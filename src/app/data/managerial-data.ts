import { SHIPMENTS, type Shipment } from "./mock-shipments";
import { getShipmentDetail } from "./shipment-details";
import { getLotGuide, LOT_GUIDE_BRANCHES } from "./mock-lot-guides";
import { MODALITIES, type ModalityKey } from "./fleet-config";
import { parseMockDate, inDateRange, formatShortDate, MOCK_TODAY, type DateRange } from "./date-utils";
import { resolveColor } from "../components/fleet/map/marker-utils";

// P-06 never covers terrestre.
export const MANAGERIAL_MODALITIES: ModalityKey[] = ["air", "sea", "courier"];
const IN_SCOPE = SHIPMENTS.filter((s) => s.modality !== "ground");

export interface ManagerialFilters {
  modality: ModalityKey | "all";
  range: DateRange;
}

function modalitiesToShow(filters: ManagerialFilters): ModalityKey[] {
  return filters.modality === "all" ? MANAGERIAL_MODALITIES : [filters.modality];
}

function lastUpdateTs(s: Shipment): string | undefined {
  return getShipmentDetail(s).history.at(-1)?.timestamp;
}

export interface ModalityDatum {
  modality: ModalityKey;
  label: string;
  value: number;
  color: string;
}

/** a) Active (non-delivered) shipments, counted per modality. */
export function getActiveVolumeByModality(filters: ManagerialFilters): ModalityDatum[] {
  return modalitiesToShow(filters).map((m) => ({
    modality: m,
    label: MODALITIES[m].label,
    value: IN_SCOPE.filter(
      (s) => s.modality === m && s.status !== "delivered" && inDateRange(lastUpdateTs(s), filters.range),
    ).length,
    color: resolveColor(MODALITIES[m].color),
  }));
}

export interface DailyDatum {
  date: string;
  value: number;
}

/** Deterministic pseudo-random 0..1, so the same (day, seed) always produces
 *  the same value — no flicker on re-render, no real RNG dependency. */
function seededNoise(n: number): number {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** Smooth-ish deterministic daily count: a slow oscillation plus a bit of
 *  jitter, clamped to a small non-negative integer range. */
function dailySyntheticValue(dayIndex: number, seed: number, baseline: number, amplitude: number): number {
  const wave = Math.sin((dayIndex + seed) / 4.5) * 0.5 + 0.5;
  const jitter = seededNoise(dayIndex * 7 + seed * 31);
  return Math.max(0, Math.round(baseline + amplitude * (wave * 0.65 + jitter * 0.35)));
}

function daySpan(range: DateRange): { days: number; end: Date } {
  const end = range.to ? new Date(`${range.to}T00:00:00`) : MOCK_TODAY;
  if (!range.from) return { days: 30, end };
  const start = new Date(`${range.from}T00:00:00`);
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
  return { days: Math.min(90, Math.max(1, days)), end };
}

/** Real seeded incidents in the mock data only span about a week — not
 *  enough to show a legible monthly trend. This generates a deterministic,
 *  plausible daily series over the selected range (30 days by default),
 *  scaled by the active modality filter, so the trend line has real depth
 *  to show. It's demo trend data, not derived from individual shipment
 *  records the way the rest of the dashboard's indicators are. */
export function getIncidentTrend(filters: ManagerialFilters): DailyDatum[] {
  const { days, end } = daySpan(filters.range);
  const scale = filters.modality === "all" ? 1 : 0.4;
  const seed = filters.modality === "all" ? 11 : 11 + MANAGERIAL_MODALITIES.indexOf(filters.modality) * 13 + 5;
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(end);
    d.setDate(d.getDate() - (days - 1 - i));
    return { date: formatShortDate(d), value: dailySyntheticValue(i, seed, 1.6 * scale, 2.2 * scale) };
  });
}

/** c) Average transit days (departure → arrived/delivered) per modality. */
export function getAvgTransitTimeByModality(filters: ManagerialFilters): ModalityDatum[] {
  return modalitiesToShow(filters).map((m) => {
    const durations: number[] = [];
    for (const s of IN_SCOPE) {
      if (s.modality !== m) continue;
      const history = getShipmentDetail(s).history;
      const departure = history[0];
      if (!inDateRange(departure?.timestamp, filters.range)) continue;
      const arrival = history.find((h) => h.status === "arrived" || h.status === "delivered");
      const d1 = parseMockDate(departure?.timestamp);
      const d2 = arrival ? parseMockDate(arrival.timestamp) : null;
      if (d1 && d2) durations.push(Math.round((d2.getTime() - d1.getTime()) / 86_400_000));
    }
    const avg = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;
    return {
      modality: m,
      label: MODALITIES[m].label,
      value: Math.round(avg * 10) / 10,
      color: resolveColor(MODALITIES[m].color),
    };
  });
}

/** d) Shipments currently in retención/retraso, per modality — uses the same
 *  warning color everywhere else in Fleet uses for this status. */
export function getFrequentDelaysByModality(filters: ManagerialFilters): ModalityDatum[] {
  const color = resolveColor("var(--state-warning-border)");
  return modalitiesToShow(filters).map((m) => ({
    modality: m,
    label: MODALITIES[m].label,
    value: IN_SCOPE.filter(
      (s) => s.modality === m && s.status === "heldDelayed" && inDateRange(lastUpdateTs(s), filters.range),
    ).length,
    color,
  }));
}

export interface BranchDatum {
  branch: string;
  value: number;
}

/** e) Delivered courier packages per sucursal — sucursal only exists within
 *  courier, so this ignores anything but a courier-compatible modality filter. */
export function getDeliveredPackagesByBranch(
  filters: ManagerialFilters,
  branchFilter: string,
): { data: BranchDatum[]; applicable: boolean } {
  const applicable = filters.modality === "all" || filters.modality === "courier";
  if (!applicable) return { data: [], applicable };

  const counts = new Map<string, number>(LOT_GUIDE_BRANCHES.map((b) => [b, 0]));
  const delivered = SHIPMENTS.filter((s) => s.modality === "courier" && s.status === "delivered");
  for (const s of delivered) {
    if (!inDateRange(lastUpdateTs(s), filters.range)) continue;
    for (const pkg of getShipmentDetail(s).packages) {
      if (!pkg.lotGuideId) continue;
      const branch = getLotGuide(pkg.lotGuideId).destinationBranch;
      counts.set(branch, (counts.get(branch) ?? 0) + 1);
    }
  }

  const data = LOT_GUIDE_BRANCHES.filter((b) => branchFilter === "all" || b === branchFilter).map((b) => ({
    branch: b,
    value: counts.get(b) ?? 0,
  }));
  return { data, applicable };
}

/** Builds a /reports link that pre-applies the closest matching filters for
 *  the given report type — used by every card's "Ver reporte completo". */
export function buildReportLink(
  reportType: "activeShipments" | "transitTimes" | "incidentFrequency" | "frequentDelays",
  filters: ManagerialFilters,
): string {
  const params = new URLSearchParams({ type: reportType });
  if (filters.modality !== "all") params.set("modality", filters.modality);
  if (filters.range.from) params.set("from", filters.range.from);
  if (filters.range.to) params.set("to", filters.range.to);
  return `/reports?${params.toString()}`;
}
