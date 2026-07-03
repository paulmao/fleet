import { SHIPMENTS, getVehicle, type Shipment } from "./mock-shipments";
import { getShipmentDetail } from "./shipment-details";
import { MODALITIES, STATUSES, type ModalityKey, type StatusKey } from "./fleet-config";
import { parseMockDate, daysAgoFromTimestamp, inDateRange } from "./date-utils";

export type ReportTypeKey = "activeShipments" | "transitTimes" | "incidentFrequency" | "frequentDelays";

export interface ReportTypeConfig {
  key: ReportTypeKey;
  label: string;
  description: string;
}

export const REPORT_TYPES: ReportTypeConfig[] = [
  { key: "activeShipments", label: "Envíos activos", description: "Guías en curso, con su estado y ruta actuales." },
  { key: "transitTimes", label: "Tiempos de tránsito", description: "Días entre salida y llegada por guía." },
  { key: "incidentFrequency", label: "Frecuencia de incidencias", description: "Incidencias registradas por guía." },
  { key: "frequentDelays", label: "Retrasos frecuentes", description: "Guías en retención o retraso." },
];

// Report data only ever covers aéreo/marítimo/courier — terrestre is out of scope.
const IN_SCOPE_SHIPMENTS = SHIPMENTS.filter((s) => s.modality !== "ground");

export const ROUTE_OPTIONS: string[] = Array.from(
  new Set(IN_SCOPE_SHIPMENTS.map((s) => `${s.origin} → ${s.destination}`)),
).sort();

/** Every distinct incident type currently present in the data (seeded +
 *  anything logged via the P-05 form), so the filter never offers a type
 *  with zero possible results. */
export function getIncidentTypeOptions(): string[] {
  const types = new Set<string>();
  for (const shipment of IN_SCOPE_SHIPMENTS) {
    for (const inc of getShipmentDetail(shipment).incidents) types.add(inc.type);
  }
  return Array.from(types).sort();
}

export type ReportColumnKind = "text" | "modality" | "status" | "incidentStatus";

export interface ReportColumn {
  key: string;
  label: string;
  kind?: ReportColumnKind;
  align?: "left" | "right";
}

export interface ReportRow {
  [key: string]: string;
}

export interface ReportResult {
  columns: ReportColumn[];
  rows: ReportRow[];
}

// ─── Filters ────────────────────────────────────────────────────────────────
export type DateRangeFilter = { from: string; to: string }; // yyyy-mm-dd, "" = unbounded

export interface ActiveShipmentsFilters {
  modality: ModalityKey | "all";
  status: StatusKey | "all";
  date: "all" | "today" | "7d" | "30d";
}

export interface TransitTimesFilters {
  modality: ModalityKey | "all";
  range: DateRangeFilter;
  route: string; // "" = all
}

export interface IncidentFrequencyFilters {
  modality: ModalityKey | "all";
  incidentType: string; // "" = all
  range: DateRangeFilter;
}

export interface FrequentDelaysFilters {
  modality: ModalityKey | "all";
  range: DateRangeFilter;
}

function vehicleText(shipment: Shipment): string {
  return getVehicle(shipment)?.value ?? "—";
}

// ─── Report generators ──────────────────────────────────────────────────────
export function generateActiveShipmentsReport(filters: ActiveShipmentsFilters): ReportResult {
  const rows: ReportRow[] = IN_SCOPE_SHIPMENTS.filter((s) => {
    if (filters.modality !== "all" && s.modality !== filters.modality) return false;
    if (filters.status !== "all" && s.status !== filters.status) return false;
    const daysAgo = daysAgoFromTimestamp(
      getShipmentDetail(s).history.at(-1)?.timestamp,
    );
    if (filters.date === "today" && daysAgo > 0) return false;
    if (filters.date === "7d" && daysAgo > 7) return false;
    if (filters.date === "30d" && daysAgo > 30) return false;
    return true;
  }).map((s) => ({
    tracking: s.tracking,
    modality: s.modality,
    status: s.status,
    route: `${s.origin} → ${s.destination}`,
    vehicle: vehicleText(s),
    eta: s.eta && s.eta.trim() ? s.eta : "Por confirmar",
  }));

  return {
    columns: [
      { key: "tracking", label: "Guía" },
      { key: "modality", label: "Modalidad", kind: "modality" },
      { key: "status", label: "Estado", kind: "status" },
      { key: "route", label: "Ruta" },
      { key: "vehicle", label: "Vuelo / Naviera" },
      { key: "eta", label: "ETA" },
    ],
    rows,
  };
}

export function generateTransitTimesReport(filters: TransitTimesFilters): ReportResult {
  const rows: ReportRow[] = [];

  for (const s of IN_SCOPE_SHIPMENTS) {
    if (filters.modality !== "all" && s.modality !== filters.modality) continue;
    const route = `${s.origin} → ${s.destination}`;
    if (filters.route && route !== filters.route) continue;

    const history = getShipmentDetail(s).history;
    const departure = history[0];
    const arrival = history.find((h) => h.status === "arrived" || h.status === "delivered");
    if (!inDateRange(departure?.timestamp, filters.range)) continue;

    const departureDate = parseMockDate(departure?.timestamp);
    const arrivalDate = arrival ? parseMockDate(arrival.timestamp) : null;
    const transitDays =
      departureDate && arrivalDate
        ? Math.max(0, Math.round((arrivalDate.getTime() - departureDate.getTime()) / 86_400_000))
        : null;

    rows.push({
      tracking: s.tracking,
      modality: s.modality,
      route,
      departure: departure?.timestamp ?? "—",
      arrival: arrival?.timestamp ?? "En tránsito",
      transitDays: transitDays !== null ? `${transitDays} día${transitDays === 1 ? "" : "s"}` : "—",
    });
  }

  return {
    columns: [
      { key: "tracking", label: "Guía" },
      { key: "modality", label: "Modalidad", kind: "modality" },
      { key: "route", label: "Ruta" },
      { key: "departure", label: "Salida" },
      { key: "arrival", label: "Llegada" },
      { key: "transitDays", label: "Días en tránsito", align: "right" },
    ],
    rows,
  };
}

export function generateIncidentFrequencyReport(filters: IncidentFrequencyFilters): ReportResult {
  const rows: ReportRow[] = [];

  for (const s of IN_SCOPE_SHIPMENTS) {
    if (filters.modality !== "all" && s.modality !== filters.modality) continue;
    for (const inc of getShipmentDetail(s).incidents) {
      if (filters.incidentType && inc.type !== filters.incidentType) continue;
      if (!inDateRange(inc.date, filters.range)) continue;
      rows.push({
        tracking: s.tracking,
        modality: s.modality,
        type: inc.type,
        date: inc.date,
        status: inc.status,
        _incidentStatus: inc.status,
      });
    }
  }

  return {
    columns: [
      { key: "tracking", label: "Guía" },
      { key: "modality", label: "Modalidad", kind: "modality" },
      { key: "type", label: "Tipo de incidencia" },
      { key: "date", label: "Fecha" },
      { key: "status", label: "Estado", kind: "incidentStatus" },
    ],
    rows,
  };
}

export function generateFrequentDelaysReport(filters: FrequentDelaysFilters): ReportResult {
  const rows: ReportRow[] = IN_SCOPE_SHIPMENTS.filter((s) => {
    if (s.status !== "heldDelayed") return false;
    if (filters.modality !== "all" && s.modality !== filters.modality) return false;
    const lastTs = getShipmentDetail(s).history.at(-1)?.timestamp;
    return inDateRange(lastTs, filters.range);
  }).map((s) => ({
    tracking: s.tracking,
    modality: s.modality,
    route: `${s.origin} → ${s.destination}`,
    reason: s.attentionReason ?? "Retraso en tránsito",
    status: s.status,
  }));

  return {
    columns: [
      { key: "tracking", label: "Guía" },
      { key: "modality", label: "Modalidad", kind: "modality" },
      { key: "route", label: "Ruta" },
      { key: "reason", label: "Motivo" },
      { key: "status", label: "Estado", kind: "status" },
    ],
    rows,
  };
}

// ─── Export helpers ─────────────────────────────────────────────────────────
function cell(columns: ReportColumn[], row: ReportRow, col: ReportColumn): string {
  if (col.kind === "modality") return MODALITIES[row[col.key] as ModalityKey]?.label ?? row[col.key];
  if (col.kind === "status") return STATUSES[row[col.key] as StatusKey]?.label ?? row[col.key];
  return row[col.key] ?? "";
}

function escapeCsv(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function toCSV({ columns, rows }: ReportResult): string {
  const header = columns.map((c) => escapeCsv(c.label)).join(",");
  const body = rows
    .map((row) => columns.map((c) => escapeCsv(cell(columns, row, c))).join(","))
    .join("\n");
  return `${header}\n${body}`;
}

/** Minimal HTML table saved with an .xls extension — Excel opens this natively. */
export function toExcelHtml({ columns, rows }: ReportResult, title: string): string {
  const head = columns.map((c) => `<th>${c.label}</th>`).join("");
  const body = rows
    .map((row) => `<tr>${columns.map((c) => `<td>${cell(columns, row, c)}</td>`).join("")}</tr>`)
    .join("");
  return `<html><head><meta charset="UTF-8"><title>${title}</title></head><body><table border="1"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></body></html>`;
}

export function downloadFile(content: string, mime: string, filename: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ─── Report history (in-memory, seeded) ────────────────────────────────────
export interface ReportHistoryEntry {
  id: string;
  type: ReportTypeKey;
  typeLabel: string;
  filtersSummary: string;
  generatedAt: string;
  user: string;
  result: ReportResult;
}

let nextHistoryId = 1;
const history: ReportHistoryEntry[] = [
  {
    id: `hist-${nextHistoryId++}`,
    type: "activeShipments",
    typeLabel: "Envíos activos",
    filtersSummary: "Modalidad: Aéreo · Estado: Todos · Fecha: Últimos 7 días",
    generatedAt: "01 jul · 09:15",
    user: "M. Rosario",
    result: generateActiveShipmentsReport({ modality: "air", status: "all", date: "7d" }),
  },
  {
    id: `hist-${nextHistoryId++}`,
    type: "frequentDelays",
    typeLabel: "Retrasos frecuentes",
    filtersSummary: "Modalidad: Todas · Sin rango de fechas",
    generatedAt: "29 jun · 16:40",
    user: "J. Peña",
    result: generateFrequentDelaysReport({ modality: "all", range: { from: "", to: "" } }),
  },
  {
    id: `hist-${nextHistoryId++}`,
    type: "incidentFrequency",
    typeLabel: "Frecuencia de incidencias",
    filtersSummary: "Modalidad: Courier · Tipo: Todos",
    generatedAt: "27 jun · 11:05",
    user: "J. Ramírez",
    result: generateIncidentFrequencyReport({ modality: "courier", incidentType: "", range: { from: "", to: "" } }),
  },
];

export function getReportHistory(): ReportHistoryEntry[] {
  return history;
}

export function addReportHistoryEntry(entry: Omit<ReportHistoryEntry, "id" | "generatedAt">): void {
  history.unshift({
    id: `hist-${nextHistoryId++}`,
    generatedAt: `Hoy · ${formatTime(new Date())}`,
    ...entry,
  });
}

export function removeReportHistoryEntry(id: string): void {
  const idx = history.findIndex((h) => h.id === id);
  if (idx !== -1) history.splice(idx, 1);
}

function formatTime(d: Date): string {
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m} ${d.getHours() >= 12 ? "PM" : "AM"}`;
}
