import { useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { BarChart3, Boxes, Download, Timer, AlertOctagon, Hourglass, FileSpreadsheet, FileText, FileDown } from "lucide-react";
import { MODALITIES, STATUSES, STATUS_FLOW, type ModalityKey, type StatusKey } from "../../../data/fleet-config";
import { SESSION_USER } from "../../../data/session";
import {
  REPORT_TYPES,
  ROUTE_OPTIONS,
  getIncidentTypeOptions,
  generateActiveShipmentsReport,
  generateTransitTimesReport,
  generateIncidentFrequencyReport,
  generateFrequentDelaysReport,
  toCSV,
  toExcelHtml,
  downloadFile,
  getReportHistory,
  addReportHistoryEntry,
  type ReportTypeKey,
  type ReportResult,
  type ActiveShipmentsFilters,
  type TransitTimesFilters,
  type IncidentFrequencyFilters,
  type FrequentDelaysFilters,
  type DateRangeFilter,
} from "../../../data/reports-data";
import { ReportTable } from "./report-table";
import { ReportHistory } from "./report-history";
import { DateRangeInputs } from "../date-range-inputs";

const REPORT_TYPE_KEYS = REPORT_TYPES.map((t) => t.key);
function isReportTypeKey(v: string | null): v is ReportTypeKey {
  return !!v && (REPORT_TYPE_KEYS as string[]).includes(v);
}
function isModalityKey(v: string | null): v is ModalityKey {
  return v === "air" || v === "sea" || v === "courier";
}

const TYPE_ICONS: Record<ReportTypeKey, typeof Boxes> = {
  activeShipments: Boxes,
  transitTimes: Timer,
  incidentFrequency: AlertOctagon,
  frequentDelays: Hourglass,
};

// Reports never cover terrestre.
const REPORT_MODALITIES: ModalityKey[] = ["air", "sea", "courier"];
const STATUS_ORDER: StatusKey[] = [...STATUS_FLOW, "incident"];

function modalityLabel(m: ModalityKey | "all"): string {
  return m === "all" ? "Todas" : MODALITIES[m].label;
}
function dateLabel(d: "all" | "today" | "7d" | "30d"): string {
  return { all: "Todas las fechas", today: "Hoy", "7d": "Últimos 7 días", "30d": "Últimos 30 días" }[d];
}
function rangeLabel(r: DateRangeFilter): string {
  if (!r.from && !r.to) return "Todas las fechas";
  return `${r.from || "…"} a ${r.to || "…"}`;
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <span className="mb-1.5 block" style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>
      {children}
    </span>
  );
}

const selectStyle = {
  backgroundColor: "var(--card-bg)",
  borderColor: "var(--fleet-border)",
  color: "var(--text-primary)",
  borderRadius: "var(--radius-component)",
  padding: "7px 10px",
  fontSize: 13,
};

function ModalityChips({ value, onChange }: { value: ModalityKey | "all"; onChange: (v: ModalityKey | "all") => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onChange("all")}
        className="inline-flex items-center rounded-full border px-2.5 py-1 transition-colors"
        style={
          value === "all"
            ? { backgroundColor: "var(--brand-blue)", borderColor: "var(--brand-blue)", color: "#fff" }
            : { backgroundColor: "var(--card-bg)", borderColor: "var(--fleet-border)", color: "var(--text-secondary)" }
        }
      >
        <span style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1 }}>Todas</span>
      </button>
      {REPORT_MODALITIES.map((key) => {
        const { label, Icon, color, bg, text } = MODALITIES[key];
        const active = value === key;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors"
            style={
              active
                ? { backgroundColor: bg, borderColor: color, color: text }
                : { backgroundColor: "var(--card-bg)", borderColor: "var(--fleet-border)", color: "var(--text-secondary)" }
            }
          >
            <Icon size={12} style={{ color: active ? color : "var(--text-disabled)" }} strokeWidth={2.25} />
            <span style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1 }}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ReportsPage() {
  const [searchParams] = useSearchParams();
  const initialModality = isModalityKey(searchParams.get("modality")) ? (searchParams.get("modality") as ModalityKey) : "all";
  const initialRange = { from: searchParams.get("from") ?? "", to: searchParams.get("to") ?? "" };

  const [type, setType] = useState<ReportTypeKey>(
    () => (isReportTypeKey(searchParams.get("type")) ? (searchParams.get("type") as ReportTypeKey) : "activeShipments"),
  );
  const [preview, setPreview] = useState<ReportResult | null>(null);
  const [historyVersion, setHistoryVersion] = useState(0);
  const historyEntries = useMemo(() => getReportHistory(), [historyVersion]);
  const incidentTypeOptions = useMemo(() => getIncidentTypeOptions(), []);

  // Pre-filled from the query string when arriving from P-06's "Ver reporte
  // completo" links; a plain visit to /reports leaves everything unfiltered.
  const [activeFilters, setActiveFilters] = useState<ActiveShipmentsFilters>({
    modality: initialModality, status: "all", date: "all",
  });
  const [transitFilters, setTransitFilters] = useState<TransitTimesFilters>({
    modality: initialModality, range: initialRange, route: "",
  });
  const [incidentFilters, setIncidentFilters] = useState<IncidentFrequencyFilters>({
    modality: initialModality, incidentType: "", range: initialRange,
  });
  const [delayFilters, setDelayFilters] = useState<FrequentDelaysFilters>({
    modality: initialModality, range: initialRange,
  });

  function selectType(key: ReportTypeKey) {
    setType(key);
    setPreview(null);
  }

  function handleGenerate() {
    const typeLabel = REPORT_TYPES.find((t) => t.key === type)!.label;
    let result: ReportResult;
    let filtersSummary: string;

    if (type === "activeShipments") {
      result = generateActiveShipmentsReport(activeFilters);
      filtersSummary = `Modalidad: ${modalityLabel(activeFilters.modality)} · Estado: ${
        activeFilters.status === "all" ? "Todos" : STATUSES[activeFilters.status].label
      } · Fecha: ${dateLabel(activeFilters.date)}`;
    } else if (type === "transitTimes") {
      result = generateTransitTimesReport(transitFilters);
      filtersSummary = `Modalidad: ${modalityLabel(transitFilters.modality)} · Ruta: ${
        transitFilters.route || "Todas"
      } · ${rangeLabel(transitFilters.range)}`;
    } else if (type === "incidentFrequency") {
      result = generateIncidentFrequencyReport(incidentFilters);
      filtersSummary = `Modalidad: ${modalityLabel(incidentFilters.modality)} · Tipo: ${
        incidentFilters.incidentType || "Todos"
      } · ${rangeLabel(incidentFilters.range)}`;
    } else {
      result = generateFrequentDelaysReport(delayFilters);
      filtersSummary = `Modalidad: ${modalityLabel(delayFilters.modality)} · ${rangeLabel(delayFilters.range)}`;
    }

    setPreview(result);
    addReportHistoryEntry({ type, typeLabel, filtersSummary, user: SESSION_USER.name, result });
    setHistoryVersion((v) => v + 1);
  }

  function exportCSV() {
    if (!preview) return;
    downloadFile(toCSV(preview), "text/csv;charset=utf-8", `reporte-${type}.csv`);
  }
  function exportExcel() {
    if (!preview) return;
    const typeLabel = REPORT_TYPES.find((t) => t.key === type)!.label;
    downloadFile(toExcelHtml(preview, typeLabel), "application/vnd.ms-excel", `reporte-${type}.xls`);
  }
  function exportPDF() {
    window.print();
  }

  const hasRows = !!preview && preview.rows.length > 0;

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-5 md:px-6">
      <div className="mb-5 flex items-center gap-3">
        <BarChart3 size={22} style={{ color: "var(--brand-blue)" }} />
        <h1 style={{ color: "var(--text-primary)", fontSize: 22, fontWeight: 700, letterSpacing: "-0.01em" }}>
          Reportes
        </h1>
      </div>

      {/* Report type selector */}
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {REPORT_TYPES.map((rt) => {
          const Icon = TYPE_ICONS[rt.key];
          const selected = type === rt.key;
          return (
            <button
              key={rt.key}
              onClick={() => selectType(rt.key)}
              className="border text-left transition-colors"
              style={{
                borderColor: selected ? "var(--brand-blue)" : "var(--fleet-border)",
                borderWidth: selected ? 1.5 : 1,
                backgroundColor: selected ? "var(--brand-blue-light)" : "var(--card-bg)",
                borderRadius: "var(--radius-card)",
                padding: 16,
              }}
            >
              <span
                className="mb-2.5 grid place-items-center rounded-md"
                style={{
                  width: 32,
                  height: 32,
                  backgroundColor: selected ? "#fff" : "var(--app-bg)",
                  color: selected ? "var(--brand-blue)" : "var(--text-secondary)",
                }}
              >
                <Icon size={16} />
              </span>
              <div style={{ color: selected ? "var(--brand-blue-dark)" : "var(--text-primary)", fontSize: 13.5, fontWeight: 600 }}>
                {rt.label}
              </div>
              <div className="mt-0.5" style={{ color: "var(--text-secondary)", fontSize: 12, lineHeight: 1.4 }}>
                {rt.description}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div
        className="mb-4 border"
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--fleet-border)",
          borderRadius: "var(--radius-card)",
          padding: "16px 18px",
        }}
      >
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          {type === "activeShipments" && (
            <>
              <div>
                <FieldLabel>Modalidad</FieldLabel>
                <ModalityChips value={activeFilters.modality} onChange={(v) => setActiveFilters({ ...activeFilters, modality: v })} />
              </div>
              <div>
                <FieldLabel>Estado</FieldLabel>
                <select
                  value={activeFilters.status}
                  onChange={(e) => setActiveFilters({ ...activeFilters, status: e.target.value as StatusKey | "all" })}
                  className="border outline-none"
                  style={selectStyle}
                >
                  <option value="all">Cualquier estado</option>
                  {STATUS_ORDER.map((s) => (
                    <option key={s} value={s}>{STATUSES[s].label}</option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel>Fecha</FieldLabel>
                <select
                  value={activeFilters.date}
                  onChange={(e) => setActiveFilters({ ...activeFilters, date: e.target.value as ActiveShipmentsFilters["date"] })}
                  className="border outline-none"
                  style={selectStyle}
                >
                  <option value="all">Todas las fechas</option>
                  <option value="today">Hoy</option>
                  <option value="7d">Últimos 7 días</option>
                  <option value="30d">Últimos 30 días</option>
                </select>
              </div>
            </>
          )}

          {type === "transitTimes" && (
            <>
              <div>
                <FieldLabel>Modalidad</FieldLabel>
                <ModalityChips value={transitFilters.modality} onChange={(v) => setTransitFilters({ ...transitFilters, modality: v })} />
              </div>
              <div>
                <FieldLabel>Rango de fechas</FieldLabel>
                <DateRangeInputs value={transitFilters.range} onChange={(v) => setTransitFilters({ ...transitFilters, range: v })} />
              </div>
              <div>
                <FieldLabel>Ruta</FieldLabel>
                <select
                  value={transitFilters.route}
                  onChange={(e) => setTransitFilters({ ...transitFilters, route: e.target.value })}
                  className="border outline-none"
                  style={{ ...selectStyle, maxWidth: 220 }}
                >
                  <option value="">Todas las rutas</option>
                  {ROUTE_OPTIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {type === "incidentFrequency" && (
            <>
              <div>
                <FieldLabel>Modalidad</FieldLabel>
                <ModalityChips value={incidentFilters.modality} onChange={(v) => setIncidentFilters({ ...incidentFilters, modality: v })} />
              </div>
              <div>
                <FieldLabel>Tipo de incidencia</FieldLabel>
                <select
                  value={incidentFilters.incidentType}
                  onChange={(e) => setIncidentFilters({ ...incidentFilters, incidentType: e.target.value })}
                  className="border outline-none"
                  style={{ ...selectStyle, maxWidth: 220 }}
                >
                  <option value="">Cualquier tipo</option>
                  {incidentTypeOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel>Rango de fechas</FieldLabel>
                <DateRangeInputs value={incidentFilters.range} onChange={(v) => setIncidentFilters({ ...incidentFilters, range: v })} />
              </div>
            </>
          )}

          {type === "frequentDelays" && (
            <>
              <div>
                <FieldLabel>Modalidad</FieldLabel>
                <ModalityChips value={delayFilters.modality} onChange={(v) => setDelayFilters({ ...delayFilters, modality: v })} />
              </div>
              <div>
                <FieldLabel>Rango de fechas</FieldLabel>
                <DateRangeInputs value={delayFilters.range} onChange={(v) => setDelayFilters({ ...delayFilters, range: v })} />
              </div>
            </>
          )}
        </div>

        <button
          onClick={handleGenerate}
          className="mt-5 rounded-md transition-colors"
          style={{
            backgroundColor: "var(--brand-blue)",
            color: "#fff",
            padding: "9px 18px",
            fontSize: 13.5,
            fontWeight: 600,
            borderRadius: "var(--radius-component)",
          }}
        >
          Generar vista previa
        </button>
      </div>

      {/* Preview */}
      {preview && (
        <div
          className="mb-4 border"
          style={{
            backgroundColor: "var(--card-bg)",
            borderColor: "var(--fleet-border)",
            borderRadius: "var(--radius-card)",
            padding: 20,
          }}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 style={{ color: "var(--text-primary)", fontSize: 15, fontWeight: 600 }}>
              Vista previa
              <span className="ml-2" style={{ color: "var(--text-secondary)", fontSize: 12.5, fontWeight: 500 }}>
                {preview.rows.length} resultado{preview.rows.length === 1 ? "" : "s"}
              </span>
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { label: "Exportar CSV", icon: FileText, onClick: exportCSV },
                  { label: "Exportar Excel", icon: FileSpreadsheet, onClick: exportExcel },
                  { label: "Exportar PDF", icon: FileDown, onClick: exportPDF },
                ] as const
              ).map(({ label, icon: Icon, onClick }) => (
                <button
                  key={label}
                  onClick={onClick}
                  disabled={!hasRows}
                  className="inline-flex items-center gap-1.5 rounded-md border transition-colors disabled:cursor-not-allowed"
                  style={{
                    borderColor: hasRows ? "var(--brand-blue)" : "var(--fleet-border)",
                    color: hasRows ? "var(--brand-blue)" : "var(--text-disabled)",
                    backgroundColor: "transparent",
                    padding: "7px 12px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    borderRadius: "var(--radius-component)",
                  }}
                >
                  <Download size={13} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div
            id="report-print-area"
            className="border"
            style={{ borderColor: "var(--fleet-border)", borderRadius: "var(--radius-component)" }}
          >
            <ReportTable columns={preview.columns} rows={preview.rows} />
          </div>
        </div>
      )}

      <ReportHistory entries={historyEntries} onChange={() => setHistoryVersion((v) => v + 1)} />
    </main>
  );
}
