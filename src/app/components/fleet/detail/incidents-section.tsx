import { Plus, AlertOctagon, User, MapPin, Package2, Paperclip, Trash2 } from "lucide-react";
import type { Incident, IncidentSeverity } from "../../../data/shipment-details";
import type { SemanticVariant } from "../../../data/fleet-config";
import { SEMANTIC } from "../../../data/fleet-config";

const INCIDENT_STATUS_VARIANT: Record<Incident["status"], SemanticVariant> = {
  Abierta: "error",
  "En proceso": "warning",
  Resuelta: "success",
};

const SEVERITY_VARIANT: Record<IncidentSeverity, SemanticVariant> = {
  Baja: "info",
  Media: "warning",
  Alta: "error",
};

function IncidentStatusBadge({ status }: { status: Incident["status"] }) {
  const { text, bg, border } = SEMANTIC[INCIDENT_STATUS_VARIANT[status]];
  return (
    <span
      className="inline-flex items-center rounded-full border px-2.5 py-1"
      style={{ backgroundColor: bg, borderColor: border, color: text, fontSize: 12, fontWeight: 500 }}
    >
      {status}
    </span>
  );
}

function SeverityBadge({ severity }: { severity: IncidentSeverity }) {
  const { text, bg, border } = SEMANTIC[SEVERITY_VARIANT[severity]];
  return (
    <span
      className="inline-flex items-center rounded-full border px-2 py-0.5"
      style={{ backgroundColor: bg, borderColor: border, color: text, fontSize: 11, fontWeight: 600 }}
    >
      Severidad: {severity}
    </span>
  );
}

interface IncidentsSectionProps {
  incidents: Incident[];
  onRegister: () => void;
  onRemove: (incidentId: string) => void;
}

export function IncidentsSection({ incidents, onRegister, onRemove }: IncidentsSectionProps) {
  return (
    <section
      className="border"
      style={{
        backgroundColor: "var(--card-bg)",
        borderColor: "var(--fleet-border)",
        borderRadius: "var(--radius-card)",
        padding: 20,
      }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 600 }}>
          Incidencias registradas
        </h2>
        <button
          onClick={onRegister}
          className="inline-flex items-center gap-1.5 rounded-md transition-colors"
          style={{
            backgroundColor: "var(--brand-blue)",
            color: "#fff",
            padding: "8px 14px",
            fontSize: 13,
            fontWeight: 600,
            borderRadius: "var(--radius-component)",
          }}
        >
          <Plus size={15} />
          Registrar nueva incidencia
        </button>
      </div>

      {incidents.length === 0 ? (
        <div
          className="flex items-center gap-2"
          style={{ color: "var(--text-secondary)", fontSize: 13, padding: "8px 0" }}
        >
          <AlertOctagon size={15} style={{ color: "var(--text-disabled)" }} />
          Sin incidencias registradas
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {incidents.map((inc) => (
            <div
              key={inc.id}
              className="border"
              style={{
                borderColor: "var(--fleet-border)",
                borderRadius: "var(--radius-component)",
                padding: "10px 12px",
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div style={{ color: "var(--text-primary)", fontSize: 14, fontWeight: 500 }}>
                    {inc.type}
                  </div>
                  <div className="mt-0.5" style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                    {inc.date}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {inc.severity && <SeverityBadge severity={inc.severity} />}
                  <IncidentStatusBadge status={inc.status} />
                  {inc.id.startsWith("inc-manual-") && (
                    <button
                      onClick={() => onRemove(inc.id)}
                      aria-label="Eliminar incidencia"
                      className="grid place-items-center rounded-md transition-colors"
                      style={{ color: "var(--text-secondary)", width: 26, height: 26 }}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>

              {inc.description && (
                <div className="mt-2" style={{ color: "var(--text-primary)", fontSize: 13 }}>
                  {inc.description}
                </div>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="flex items-center gap-1" style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                  <User size={12} style={{ color: "var(--text-disabled)" }} />
                  {inc.reportedBy}
                </span>
                {inc.identifiedAt && (
                  <span className="flex items-center gap-1" style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                    <MapPin size={12} style={{ color: "var(--text-disabled)" }} />
                    Identificado en: {inc.identifiedAt}
                  </span>
                )}
                {inc.scope === "package" && inc.packageCode && (
                  <span className="flex items-center gap-1" style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                    <Package2 size={12} style={{ color: "var(--text-disabled)" }} />
                    Paquete: {inc.packageCode}
                  </span>
                )}
                {inc.attachmentName && (
                  <span className="flex items-center gap-1" style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                    <Paperclip size={12} style={{ color: "var(--text-disabled)" }} />
                    {inc.attachmentName}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
