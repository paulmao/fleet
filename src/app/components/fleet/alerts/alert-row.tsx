import { useNavigate } from "react-router";
import { Check } from "lucide-react";
import type { Alert } from "../../../data/alerts-data";
import { SEVERITY_TOKENS } from "../../../data/alerts-data";
import { ModalityTag } from "../modality-tag";

interface AlertRowProps {
  alert: Alert;
  onMarkAttended: (id: string) => void;
}

export function AlertRow({ alert, onMarkAttended }: AlertRowProps) {
  const navigate = useNavigate();
  const t = SEVERITY_TOKENS[alert.severity];
  const attended = alert.attended;

  function handleRowClick() {
    navigate(`/shipment/${alert.shipmentId}?history=1`);
  }

  function handleMarkAttended(e: React.MouseEvent) {
    e.stopPropagation();
    onMarkAttended(alert.id);
  }

  return (
    <div
      className="relative flex cursor-pointer overflow-hidden border transition-opacity"
      style={{
        backgroundColor: attended ? "var(--app-bg)" : "var(--card-bg)",
        borderColor: "var(--fleet-border)",
        borderRadius: "var(--radius-card)",
        opacity: attended ? 0.65 : 1,
      }}
      onClick={handleRowClick}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter") handleRowClick(); }}
      aria-label={`Ver detalle ${alert.tracking}`}
    >
      {/* 3px severity band */}
      <span
        className="shrink-0"
        style={{ width: 3, backgroundColor: t.band, borderRadius: "12px 0 0 12px" }}
        aria-hidden
      />

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        {/* Type + detail */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              style={{ color: t.text, fontSize: 13, fontWeight: 600 }}
            >
              {alert.type}
            </span>
            <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>
              {alert.tracking}
            </span>
            <ModalityTag modality={alert.modality} size="sm" />
          </div>
          <div
            className="mt-0.5 truncate"
            style={{ color: "var(--text-secondary)", fontSize: 12 }}
          >
            {alert.detail}
          </div>
        </div>

        {/* Right side: time + status badge */}
        <div className="flex shrink-0 items-center gap-3">
          <span style={{ color: "var(--text-disabled)", fontSize: 12 }}>{alert.time}</span>

          {attended ? (
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1"
              style={{
                backgroundColor: "var(--state-neutral-bg)",
                borderColor: "var(--state-neutral-border)",
                color: "var(--state-neutral-text)",
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              <Check size={11} />
              Atendida
            </span>
          ) : (
            <span
              className="inline-flex items-center rounded-full border px-2.5 py-1"
              style={{
                backgroundColor: "var(--state-warning-bg)",
                borderColor: "var(--state-warning-border)",
                color: "var(--state-warning-text)",
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              Pendiente
            </span>
          )}
        </div>
      </div>

      {/* "Marcar como atendida" — isolated click zone, never triggers row navigation */}
      {!attended && (
        <div
          className="flex shrink-0 items-center border-l px-4"
          style={{ borderColor: "var(--fleet-border)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={handleMarkAttended}
            className="inline-flex items-center gap-1.5 rounded-md border transition-colors"
            style={{
              borderColor: "var(--brand-blue)",
              color: "var(--brand-blue)",
              backgroundColor: "transparent",
              padding: "6px 12px",
              fontSize: 12,
              fontWeight: 600,
              borderRadius: "var(--radius-component)",
              whiteSpace: "nowrap",
            }}
          >
            <Check size={13} />
            Marcar como atendida
          </button>
        </div>
      )}
    </div>
  );
}
