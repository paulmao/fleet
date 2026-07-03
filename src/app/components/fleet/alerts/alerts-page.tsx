import { useState, useMemo } from "react";
import { Bell } from "lucide-react";
import { ALERTS_FULL, type Alert, type AlertSeverity, type AlertType } from "../../../data/alerts-data";
import { MODALITY_ORDER, MODALITIES, type ModalityKey } from "../../../data/fleet-config";
import { AlertRow } from "./alert-row";

type ModalityFilter = ModalityKey | "all";
type TypeFilter = AlertType | "all";
type StatusFilter = "all" | "pending" | "attended";

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "Todos los tipos" },
  { value: "Retraso", label: "Retraso" },
  { value: "Cambio de estado", label: "Cambio de estado" },
  { value: "Incidencia aduanal", label: "Incidencia aduanal" },
  { value: "Retención", label: "Retención" },
];

const SEVERITY_BY_TYPE: Record<AlertType, AlertSeverity> = {
  "Incidencia aduanal": "error",
  "Retraso": "warning",
  "Retención": "warning",
  "Cambio de estado": "info",
};

function Chip({
  active,
  onClick,
  children,
  color,
  bg,
  border,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  color?: string;
  bg?: string;
  border?: string;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border transition-colors"
      style={
        active
          ? {
              backgroundColor: bg ?? "var(--brand-blue)",
              borderColor: border ?? "var(--brand-blue)",
              color: color ?? "#fff",
              padding: "6px 12px",
              fontSize: 13,
              fontWeight: 600,
            }
          : {
              backgroundColor: "var(--card-bg)",
              borderColor: "var(--fleet-border)",
              color: "var(--text-secondary)",
              padding: "6px 12px",
              fontSize: 13,
              fontWeight: 500,
            }
      }
    >
      {children}
    </button>
  );
}

export function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>(ALERTS_FULL);
  const [modalityFilter, setModalityFilter] = useState<ModalityFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  function markAttended(id: string) {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, attended: true } : a))
    );
  }

  const filtered = useMemo(() => {
    return alerts
      .filter((a) => modalityFilter === "all" || a.modality === modalityFilter)
      .filter((a) => typeFilter === "all" || a.type === typeFilter)
      .filter((a) => {
        if (statusFilter === "pending") return !a.attended;
        if (statusFilter === "attended") return a.attended;
        return true;
      })
      .sort((a, b) => b.ts - a.ts);
  }, [alerts, modalityFilter, typeFilter, statusFilter]);

  const activeCount = alerts.filter((a) => !a.attended).length;

  return (
    <main className="mx-auto w-full max-w-[1000px] px-4 py-5 md:px-6">
      {/* Page header */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-3">
          <Bell size={22} style={{ color: "var(--brand-blue)" }} />
          <h1 style={{ color: "var(--text-primary)", fontSize: 22, fontWeight: 700, letterSpacing: "-0.01em" }}>
            Centro de alertas
          </h1>
        </div>
        {activeCount > 0 && (
          <span
            className="inline-flex items-center rounded-full px-2.5 py-1"
            style={{
              backgroundColor: "var(--state-error-bg)",
              color: "var(--state-error-text)",
              border: "1px solid var(--state-error-border)",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {activeCount} pendiente{activeCount !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Filters */}
      <div
        className="mb-4 border"
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--fleet-border)",
          borderRadius: "var(--radius-card)",
          padding: "14px 16px",
        }}
      >
        {/* Modalidad */}
        <div className="mb-3">
          <span style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500, display: "block", marginBottom: 8 }}>
            Modalidad
          </span>
          <div className="flex flex-wrap gap-2">
            <Chip active={modalityFilter === "all"} onClick={() => setModalityFilter("all")}>
              Todos
            </Chip>
            {MODALITY_ORDER.filter((k) => k !== "ground").map((key) => {
              const { label, Icon, color, bg, text } = MODALITIES[key];
              const isActive = modalityFilter === key;
              return (
                <button
                  key={key}
                  onClick={() => setModalityFilter(key)}
                  className="inline-flex items-center gap-1.5 rounded-full border transition-colors"
                  style={
                    isActive
                      ? { backgroundColor: bg, borderColor: color, color: text, padding: "6px 12px", fontSize: 13, fontWeight: 600 }
                      : { backgroundColor: "var(--card-bg)", borderColor: "var(--fleet-border)", color: "var(--text-secondary)", padding: "6px 12px", fontSize: 13, fontWeight: 500 }
                  }
                >
                  <Icon size={13} style={{ color: isActive ? color : "var(--text-disabled)" }} strokeWidth={2.25} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {/* Tipo */}
          <div>
            <span style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500, display: "block", marginBottom: 8 }}>
              Tipo de alerta
            </span>
            <div className="flex flex-wrap gap-2">
              {TYPE_OPTIONS.map(({ value, label }) => (
                <Chip
                  key={value}
                  active={typeFilter === value}
                  onClick={() => setTypeFilter(value)}
                  bg={value !== "all" ? `var(--state-${SEVERITY_BY_TYPE[value as AlertType] === "error" ? "error" : SEVERITY_BY_TYPE[value as AlertType] === "warning" ? "warning" : "info"}-bg)` : undefined}
                  border={value !== "all" ? `var(--state-${SEVERITY_BY_TYPE[value as AlertType] === "error" ? "error" : SEVERITY_BY_TYPE[value as AlertType] === "warning" ? "warning" : "info"}-border)` : undefined}
                  color={value !== "all" ? `var(--state-${SEVERITY_BY_TYPE[value as AlertType] === "error" ? "error" : SEVERITY_BY_TYPE[value as AlertType] === "warning" ? "warning" : "info"}-text)` : undefined}
                >
                  {label}
                </Chip>
              ))}
            </div>
          </div>

          {/* Estado */}
          <div>
            <span style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500, display: "block", marginBottom: 8 }}>
              Estado
            </span>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { value: "all", label: "Todas" },
                  { value: "pending", label: "Pendientes" },
                  { value: "attended", label: "Atendidas" },
                ] as { value: StatusFilter; label: string }[]
              ).map(({ value, label }) => (
                <Chip
                  key={value}
                  active={statusFilter === value}
                  onClick={() => setStatusFilter(value)}
                  bg={value === "pending" ? "var(--state-warning-bg)" : value === "attended" ? "var(--state-success-bg)" : undefined}
                  border={value === "pending" ? "var(--state-warning-border)" : value === "attended" ? "var(--state-success-border)" : undefined}
                  color={value === "pending" ? "var(--state-warning-text)" : value === "attended" ? "var(--state-success-text)" : undefined}
                >
                  {label}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Alerts list */}
      {filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center border"
          style={{
            backgroundColor: "var(--card-bg)",
            borderColor: "var(--fleet-border)",
            borderRadius: "var(--radius-card)",
            padding: "48px 24px",
            color: "var(--text-secondary)",
            fontSize: 14,
          }}
        >
          <Bell size={32} style={{ color: "var(--text-disabled)", marginBottom: 12 }} />
          No hay alertas activas para los filtros seleccionados
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filtered.map((alert) => (
            <AlertRow key={alert.id} alert={alert} onMarkAttended={markAttended} />
          ))}
        </div>
      )}
    </main>
  );
}
