import { ALERTS, type AlertSeverity, type FleetAlert } from "../../data/mock-alerts";

const SEVERITY_TOKENS: Record<AlertSeverity, { band: string; bg: string; text: string }> = {
  error: { band: "var(--state-error-border)", bg: "var(--state-error-bg)", text: "var(--state-error-text)" },
  warning: { band: "var(--state-warning-border)", bg: "var(--state-warning-bg)", text: "var(--state-warning-text)" },
  info: { band: "var(--state-info-border)", bg: "var(--state-info-bg)", text: "var(--state-info-text)" },
};

function AlertItem({ alert }: { alert: FleetAlert }) {
  const t = SEVERITY_TOKENS[alert.severity];
  return (
    <div
      style={{
        backgroundColor: t.bg,
        borderLeft: `3px solid ${t.band}`,
        borderRadius: "var(--radius-component)",
        padding: "10px 12px",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span style={{ color: t.text, fontSize: 13, fontWeight: 600 }}>{alert.type}</span>
        <span style={{ color: "var(--text-secondary)", fontSize: 11 }}>{alert.time}</span>
      </div>
      <div style={{ color: "var(--text-primary)", fontSize: 12, fontWeight: 500, marginTop: 2 }}>
        {alert.shipment}
      </div>
      <div style={{ color: "var(--text-secondary)", fontSize: 12, marginTop: 2 }}>
        {alert.detail}
      </div>
    </div>
  );
}

export function AlertsPanel() {
  return (
    <section
      className="border"
      style={{
        backgroundColor: "var(--card-bg)",
        borderColor: "var(--fleet-border)",
        borderRadius: "var(--radius-card)",
        padding: 16,
      }}
    >
      <h2 className="mb-3" style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 600 }}>
        Alertas activas
      </h2>

      <div className="flex flex-col gap-2.5">
        {ALERTS.map((a) => (
          <AlertItem key={a.id} alert={a} />
        ))}
      </div>

      <button
        className="mt-4 w-full rounded-md border transition-colors"
        style={{
          borderColor: "var(--brand-blue)",
          color: "var(--brand-blue)",
          backgroundColor: "transparent",
          padding: "8px 12px",
          fontSize: 13,
          fontWeight: 600,
          borderRadius: "var(--radius-component)",
        }}
      >
        Ver todas las alertas
      </button>
    </section>
  );
}
