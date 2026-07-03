// Shared helpers for parsing the app's mock timestamp format ("28 jun · 08:20",
// "02 jul · 11:45") against the fictional "today" the whole mock dataset is
// anchored to.
export const MOCK_TODAY = new Date(2026, 6, 2); // 2026-07-02

const MONTHS: Record<string, number> = {
  ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5,
  jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11,
};

/** Parses the date portion of a mock timestamp ("28 jun · 08:20") into a real Date. */
export function parseMockDate(ts: string | undefined): Date | null {
  if (!ts) return null;
  const m = ts.match(/(\d{1,2})\s+([a-zA-Zé]{3})/);
  if (!m) return null;
  const day = parseInt(m[1], 10);
  const month = MONTHS[m[2].toLowerCase()];
  if (month === undefined) return null;
  return new Date(2026, month, day);
}

export function daysAgoFromTimestamp(ts: string | undefined): number {
  const date = parseMockDate(ts);
  if (!date) return 0;
  return Math.max(0, Math.round((MOCK_TODAY.getTime() - date.getTime()) / 86_400_000));
}

/** "02 jul" style short label for a real Date, matching the mock data's format. */
export function formatShortDate(date: Date): string {
  const MONTH_LABELS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${String(date.getDate()).padStart(2, "0")} ${MONTH_LABELS[date.getMonth()]}`;
}

export interface DateRange {
  from: string; // yyyy-mm-dd, "" = unbounded
  to: string;
}

/** Whether a mock timestamp falls within a yyyy-mm-dd date range (open ends allowed).
 *  Range bounds are parsed as local midnight ("T00:00:00" suffix) — a bare
 *  "yyyy-mm-dd" string parses as UTC per spec, which silently excludes same-day
 *  data in any timezone behind UTC. */
export function inDateRange(ts: string | undefined, range: DateRange): boolean {
  const date = parseMockDate(ts);
  if (!date) return true;
  if (range.from && date < new Date(`${range.from}T00:00:00`)) return false;
  if (range.to && date > new Date(`${range.to}T00:00:00`)) return false;
  return true;
}

/** yyyy-mm-dd from local date components (avoids the UTC-shift bug of toISOString()). */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
