interface Metric {
  label: string;
  value: number;
  color: string;
}

interface MetricCardsProps {
  total: number;
  inTransit: number;
  attention: number;
  incidents: number;
}

export function MetricCards({ total, inTransit, attention, incidents }: MetricCardsProps) {
  const metrics: Metric[] = [
    { label: "Total activos", value: total, color: "var(--text-primary)" },
    { label: "En tránsito", value: inTransit, color: "var(--state-info-text)" },
    { label: "Requieren atención", value: attention, color: "var(--state-warning-text)" },
    { label: "Incidencias", value: incidents, color: "var(--state-error-text)" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {metrics.map((m) => (
        <div
          key={m.label}
          className="border"
          style={{
            backgroundColor: "var(--card-bg)",
            borderColor: "var(--fleet-border)",
            borderRadius: "var(--radius-card)",
            padding: "14px 16px",
          }}
        >
          <div style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>
            {m.label}
          </div>
          <div style={{ color: m.color, fontSize: 24, fontWeight: 700, lineHeight: 1.2 }}>
            {m.value}
          </div>
        </div>
      ))}
    </div>
  );
}
