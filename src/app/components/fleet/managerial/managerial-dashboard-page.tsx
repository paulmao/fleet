import { useMemo, useState } from "react";
import { LayoutDashboard } from "lucide-react";
import { MODALITIES, type ModalityKey } from "../../../data/fleet-config";
import { LOT_GUIDE_BRANCHES } from "../../../data/mock-lot-guides";
import { MOCK_TODAY, toISODate } from "../../../data/date-utils";
import {
  MANAGERIAL_MODALITIES,
  getActiveVolumeByModality,
  getIncidentTrend,
  getAvgTransitTimeByModality,
  getFrequentDelaysByModality,
  getDeliveredPackagesByBranch,
  buildReportLink,
  type ManagerialFilters,
} from "../../../data/managerial-data";
import { DateRangeInputs } from "../date-range-inputs";
import { IndicatorCard } from "./indicator-card";
import {
  ModalityBarChart,
  ModalityHorizontalBarChart,
  ModalityPieChart,
  BranchPieChart,
  IncidentTrendChart,
} from "./managerial-charts";

// Default view spans the last 30 days so the trend chart (and the range
// pickers) start populated instead of empty.
function defaultRange() {
  const to = MOCK_TODAY;
  const from = new Date(to);
  from.setDate(from.getDate() - 29);
  return { from: toISODate(from), to: toISODate(to) };
}

const selectStyle = {
  backgroundColor: "var(--card-bg)",
  borderColor: "var(--fleet-border)",
  color: "var(--text-primary)",
  borderRadius: "var(--radius-component)",
  padding: "6px 10px",
  fontSize: 12.5,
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
        <span style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1 }}>Todos</span>
      </button>
      {MANAGERIAL_MODALITIES.map((key) => {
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

export function ManagerialDashboardPage() {
  const [modality, setModality] = useState<ModalityKey | "all">("all");
  const [range, setRange] = useState(defaultRange);
  const [branchFilter, setBranchFilter] = useState<string>("all");

  const filters: ManagerialFilters = useMemo(() => ({ modality, range }), [modality, range]);

  const volumeData = useMemo(() => getActiveVolumeByModality(filters), [filters]);
  const incidentTrend = useMemo(() => getIncidentTrend(filters), [filters]);
  const transitData = useMemo(() => getAvgTransitTimeByModality(filters), [filters]);
  const delaysData = useMemo(() => getFrequentDelaysByModality(filters), [filters]);
  const branchResult = useMemo(() => getDeliveredPackagesByBranch(filters, branchFilter), [filters, branchFilter]);

  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 py-5 md:px-6">
      <div className="mb-5 flex items-center gap-3">
        <LayoutDashboard size={22} style={{ color: "var(--brand-blue)" }} />
        <h1 style={{ color: "var(--text-primary)", fontSize: 22, fontWeight: 700, letterSpacing: "-0.01em" }}>
          Dashboard gerencial
        </h1>
      </div>

      {/* Global filters — apply to every card except the branch chip on (e). */}
      <div
        className="mb-5 flex flex-wrap items-end gap-x-8 gap-y-3 border"
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--fleet-border)",
          borderRadius: "var(--radius-card)",
          padding: "14px 18px",
        }}
      >
        <div>
          <span className="mb-1.5 block" style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>
            Rango de fechas
          </span>
          <DateRangeInputs value={range} onChange={setRange} />
        </div>
        <div>
          <span className="mb-1.5 block" style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>
            Modalidad
          </span>
          <ModalityChips value={modality} onChange={setModality} />
        </div>
      </div>

      {/* Indicator grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <IndicatorCard
          title="Volumen de envíos activos por modalidad"
          reportHref={buildReportLink("activeShipments", filters)}
        >
          <ModalityPieChart data={volumeData} />
        </IndicatorCard>

        <IndicatorCard
          title="Tasa de incidencias — tendencia (30 días)"
          reportHref={buildReportLink("incidentFrequency", filters)}
        >
          <IncidentTrendChart data={incidentTrend} />
        </IndicatorCard>

        <IndicatorCard
          title="Tiempos de tránsito promedio"
          reportHref={buildReportLink("transitTimes", filters)}
        >
          <ModalityBarChart data={transitData} valueSuffix=" días" />
        </IndicatorCard>

        <IndicatorCard
          title="Retrasos frecuentes por modalidad"
          reportHref={buildReportLink("frequentDelays", filters)}
        >
          <ModalityHorizontalBarChart data={delaysData} />
        </IndicatorCard>

        <IndicatorCard
          title="Paquetes entregados (courier)"
          reportHref={buildReportLink("activeShipments", { modality: "courier", range })}
          extra={
            <div>
              <span className="mb-1.5 block" style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>
                Sucursal
              </span>
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="border outline-none"
                style={{ ...selectStyle, maxWidth: 220 }}
              >
                <option value="all">Todas las sucursales</option>
                {LOT_GUIDE_BRANCHES.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          }
        >
          {branchResult.applicable ? (
            <BranchPieChart data={branchResult.data} />
          ) : (
            <div
              style={{
                height: 200,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text-secondary)",
                fontSize: 12.5,
                textAlign: "center",
                padding: "0 12px",
              }}
            >
              No aplica — el concepto de sucursal es exclusivo de courier. Cambia el filtro de
              modalidad a "Todos" o "Courier" para ver este indicador.
            </div>
          )}
        </IndicatorCard>
      </div>
    </main>
  );
}
