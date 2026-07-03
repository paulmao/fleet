import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { resolveColor } from "../map/marker-utils";
import type { ModalityDatum, DailyDatum, BranchDatum } from "../../../data/managerial-data";

const AXIS_STYLE = { fontSize: 11.5, fontFamily: "Inter, sans-serif" };

function useChartTokens() {
  return {
    border: resolveColor("var(--fleet-border)"),
    textSecondary: resolveColor("var(--text-secondary)"),
    textPrimary: resolveColor("var(--text-primary)"),
    cardBg: resolveColor("var(--card-bg)"),
  };
}

function tooltipStyle(tokens: ReturnType<typeof useChartTokens>) {
  return {
    contentStyle: {
      backgroundColor: tokens.cardBg,
      border: `1px solid ${tokens.border}`,
      borderRadius: 8,
      fontSize: 12.5,
      fontFamily: "Inter, sans-serif",
      boxShadow: "0 2px 8px rgba(31,36,33,0.1)",
      padding: "6px 10px",
    },
    labelStyle: { color: tokens.textPrimary, fontWeight: 600, marginBottom: 2 },
    itemStyle: { color: tokens.textSecondary },
    cursor: { fill: "rgba(24,95,165,0.06)" },
  };
}

const EMPTY_STATE_STYLE = {
  height: 200,
  display: "flex" as const,
  alignItems: "center" as const,
  justifyContent: "center" as const,
  color: "var(--text-secondary)",
  fontSize: 12.5,
};

/** c) — one vertical bar per modality (transit-time averages). */
export function ModalityBarChart({ data, valueSuffix = "" }: { data: ModalityDatum[]; valueSuffix?: string }) {
  const tokens = useChartTokens();
  if (data.every((d) => d.value === 0)) {
    return <div style={EMPTY_STATE_STYLE}>Sin datos para estos filtros.</div>;
  }
  const allowDecimals = data.some((d) => !Number.isInteger(d.value));
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={tokens.border} />
        <XAxis dataKey="label" tick={{ ...AXIS_STYLE, fill: tokens.textSecondary }} axisLine={{ stroke: tokens.border }} tickLine={false} />
        <YAxis
          tick={{ ...AXIS_STYLE, fill: tokens.textSecondary }}
          axisLine={false}
          tickLine={false}
          width={30}
          allowDecimals={allowDecimals}
        />
        <Tooltip {...tooltipStyle(tokens)} formatter={(v: number) => [`${v}${valueSuffix}`, undefined]} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={56}>
          {data.map((d) => (
            <Cell key={d.modality} fill={d.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** d) — same per-modality shape as (c), but horizontal: visual variety and
 *  reads well even with few categories. */
export function ModalityHorizontalBarChart({ data }: { data: ModalityDatum[] }) {
  const tokens = useChartTokens();
  if (data.every((d) => d.value === 0)) {
    return <div style={EMPTY_STATE_STYLE}>Sin datos para estos filtros.</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke={tokens.border} />
        <XAxis type="number" allowDecimals={false} tick={{ ...AXIS_STYLE, fill: tokens.textSecondary }} axisLine={false} tickLine={false} />
        <YAxis
          type="category"
          dataKey="label"
          width={70}
          tick={{ ...AXIS_STYLE, fill: tokens.textSecondary }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip {...tooltipStyle(tokens)} />
        <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={22}>
          {data.map((d) => (
            <Cell key={d.modality} fill={d.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** a) — share of active shipments by modality. */
export function ModalityPieChart({ data }: { data: ModalityDatum[] }) {
  const tokens = useChartTokens();
  if (data.every((d) => d.value === 0)) {
    return <div style={EMPTY_STATE_STYLE}>Sin datos para estos filtros.</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="label" innerRadius={48} outerRadius={78} paddingAngle={data.length > 1 ? 2 : 0}>
          {data.map((d) => (
            <Cell key={d.modality} fill={d.color} stroke={tokens.cardBg} strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip {...tooltipStyle(tokens)} />
        <Legend
          verticalAlign="bottom"
          height={30}
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12, fontFamily: "Inter, sans-serif", color: tokens.textSecondary }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

/** e) — delivered courier packages, share by sucursal. */
export function BranchPieChart({ data }: { data: BranchDatum[] }) {
  const tokens = useChartTokens();
  if (data.length === 0 || data.every((d) => d.value === 0)) {
    return <div style={EMPTY_STATE_STYLE}>Sin entregas para estos filtros.</div>;
  }
  const palette = [
    resolveColor("var(--brand-green)"),
    resolveColor("var(--brand-green-dark)"),
    resolveColor("var(--brand-blue)"),
    resolveColor("var(--mode-courier)"),
  ];
  const shaped = data.map((d, i) => ({ ...d, short: d.branch.replace(/^Sucursal /, ""), color: palette[i % palette.length] }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={shaped} dataKey="value" nameKey="short" innerRadius={48} outerRadius={78} paddingAngle={shaped.length > 1 ? 2 : 0}>
          {shaped.map((d) => (
            <Cell key={d.branch} fill={d.color} stroke={tokens.cardBg} strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip {...tooltipStyle(tokens)} />
        <Legend
          verticalAlign="bottom"
          height={30}
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 11.5, fontFamily: "Inter, sans-serif", color: tokens.textSecondary }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

/** b) — daily incident trend over the selected range (30 days by default). */
export function IncidentTrendChart({ data }: { data: DailyDatum[] }) {
  const tokens = useChartTokens();
  const stroke = resolveColor("var(--brand-blue)");
  if (data.every((d) => d.value === 0)) {
    return <div style={EMPTY_STATE_STYLE}>Sin incidencias para estos filtros.</div>;
  }
  // Thin out x-axis labels once the range gets long, so they don't collide.
  const interval = data.length > 14 ? Math.ceil(data.length / 8) : 0;
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={tokens.border} />
        <XAxis
          dataKey="date"
          interval={interval}
          tick={{ ...AXIS_STYLE, fill: tokens.textSecondary }}
          axisLine={{ stroke: tokens.border }}
          tickLine={false}
        />
        <YAxis allowDecimals={false} tick={{ ...AXIS_STYLE, fill: tokens.textSecondary }} axisLine={false} tickLine={false} width={26} />
        <Tooltip {...tooltipStyle(tokens)} />
        <Line type="monotone" dataKey="value" stroke={stroke} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
