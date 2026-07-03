import { useEffect, useRef, useState, type ReactNode } from "react";
import { Paperclip, User, X } from "lucide-react";
import type { Shipment } from "../../../data/mock-shipments";
import type { Package, IncidentSeverity } from "../../../data/shipment-details";
import { addIncident } from "../../../data/shipment-details";
import { SESSION_USER } from "../../../data/session";
import { SEMANTIC, type SemanticVariant } from "../../../data/fleet-config";
import { ModalityTag } from "../modality-tag";

const INCIDENT_TYPES = [
  "Carga dañada",
  "Retraso",
  "Documentación faltante",
  "Incidencia aduanera",
  "Mercancía faltante",
  "Otro",
] as const;

const DAMAGE_LOCATIONS = [
  "Almacén de origen",
  "En tránsito",
  "Aduana",
  "Almacén de destino",
  "Con el cliente",
];

const CUSTOMS_REASONS = [
  "RUA incompleto",
  "Duda razonable del valor",
  "Falta de factura",
  "Valoración sustitutiva",
  "Permiso especial pendiente",
  "Sospecha de fraccionamiento",
  "Mercancía no manifestada",
];

const SEVERITIES: { value: IncidentSeverity; label: string; variant: SemanticVariant }[] = [
  { value: "Baja", label: "Baja", variant: "info" },
  { value: "Media", label: "Media", variant: "warning" },
  { value: "Alta", label: "Alta", variant: "error" },
];

function nowLabel(): string {
  const d = new Date();
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, "0");
  const ampm = d.getHours() >= 12 ? "PM" : "AM";
  return `Hoy · ${h}:${m} ${ampm}`;
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <span
      className="mb-1.5 block"
      style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}
    >
      {children}
    </span>
  );
}

const selectClass = "w-full border outline-none transition-colors";
const selectStyle = {
  backgroundColor: "var(--card-bg)",
  borderColor: "var(--fleet-border)",
  color: "var(--text-primary)",
  borderRadius: "var(--radius-component)",
  padding: "8px 10px",
  fontSize: 13.5,
};

interface IncidentFormModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  shipment: Shipment;
  packages: Package[];
}

export function IncidentFormModal({ open, onClose, onSaved, shipment, packages }: IncidentFormModalProps) {
  const [scope, setScope] = useState<"guide" | "package">("guide");
  const [packageCode, setPackageCode] = useState("");
  const [type, setType] = useState<(typeof INCIDENT_TYPES)[number] | "">("");
  const [damageLocation, setDamageLocation] = useState("");
  const [customsReason, setCustomsReason] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<IncidentSeverity>("Media");
  const [attachment, setAttachment] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isCourierCustoms = type === "Incidencia aduanera" && shipment.modality === "courier";

  // Reset on open.
  useEffect(() => {
    if (!open) return;
    setScope("guide");
    setPackageCode("");
    setType("");
    setDamageLocation("");
    setCustomsReason("");
    setDescription("");
    setSeverity("Media");
    setAttachment(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const canSave =
    !!type &&
    description.trim() !== "" &&
    (scope === "guide" || !!packageCode) &&
    (type !== "Carga dañada" || !!damageLocation) &&
    (!isCourierCustoms || !!customsReason);

  function handleSave() {
    if (!canSave) return;
    addIncident(shipment.id, {
      type,
      date: nowLabel(),
      status: "Abierta",
      reportedBy: SESSION_USER.name,
      identifiedAt: type === "Carga dañada" ? damageLocation : undefined,
      severity,
      scope,
      packageCode: scope === "package" ? packageCode : undefined,
      description: description.trim(),
      attachmentName: attachment?.name,
    });
    onSaved();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4"
      style={{ backgroundColor: "rgba(31,36,33,0.45)", paddingTop: "min(6vh, 56px)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Registrar incidencia"
    >
      <div
        className="flex w-full max-w-lg flex-col"
        style={{
          backgroundColor: "var(--card-bg)",
          borderRadius: 16,
          border: "1px solid var(--fleet-border)",
          maxHeight: "88vh",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 px-6 py-5"
          style={{ borderBottom: "1px solid var(--fleet-border)", flexShrink: 0 }}
        >
          <div>
            <h3 style={{ color: "var(--text-primary)", fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>
              Registrar incidencia
            </h3>
            <div className="mt-2 flex items-center gap-2">
              <span style={{ color: "var(--text-secondary)", fontSize: 13, fontWeight: 500 }}>
                {shipment.tracking}
              </span>
              <ModalityTag modality={shipment.modality} size="sm" />
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="grid shrink-0 place-items-center rounded-md"
            style={{ color: "var(--text-secondary)", width: 32, height: 32 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="flex flex-col gap-5">
            {/* Alcance */}
            <div>
              <FieldLabel>Alcance</FieldLabel>
              <div
                role="radiogroup"
                aria-label="Alcance de la incidencia"
                className="inline-flex border"
                style={{ borderColor: "var(--fleet-border)", borderRadius: "var(--radius-component)", padding: 3 }}
              >
                {(
                  [
                    { value: "guide", label: "Guía completa" },
                    { value: "package", label: "Paquete específico" },
                  ] as const
                ).map(({ value, label }) => {
                  const active = scope === value;
                  return (
                    <button
                      key={value}
                      role="radio"
                      aria-checked={active}
                      onClick={() => setScope(value)}
                      className="rounded-md transition-colors"
                      style={{
                        padding: "6px 14px",
                        fontSize: 13,
                        fontWeight: 600,
                        backgroundColor: active ? "var(--brand-blue)" : "transparent",
                        color: active ? "#fff" : "var(--text-secondary)",
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {scope === "package" && (
                <div className="mt-3">
                  <select
                    value={packageCode}
                    onChange={(e) => setPackageCode(e.target.value)}
                    className={selectClass}
                    style={selectStyle}
                  >
                    <option value="">Selecciona un paquete…</option>
                    {packages.map((p) => (
                      <option key={p.packageCode} value={p.packageCode}>
                        {p.packageCode} — {p.description}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Tipo de incidencia */}
            <div>
              <FieldLabel>Tipo de incidencia</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {INCIDENT_TYPES.map((t) => {
                  const active = type === t;
                  return (
                    <button
                      key={t}
                      onClick={() => setType(t)}
                      className="border transition-colors"
                      style={{
                        borderRadius: "var(--radius-component)",
                        padding: "6px 12px",
                        fontSize: 13,
                        fontWeight: 500,
                        backgroundColor: active ? "var(--brand-blue)" : "var(--card-bg)",
                        borderColor: active ? "var(--brand-blue)" : "var(--fleet-border)",
                        color: active ? "#fff" : "var(--text-secondary)",
                      }}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Condicional: ubicación del daño */}
            {type === "Carga dañada" && (
              <div>
                <FieldLabel>Ubicación donde se identificó el daño</FieldLabel>
                <select
                  value={damageLocation}
                  onChange={(e) => setDamageLocation(e.target.value)}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="">Selecciona una ubicación…</option>
                  {DAMAGE_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Condicional: motivo aduanero (solo courier) */}
            {isCourierCustoms && (
              <div>
                <FieldLabel>Motivo</FieldLabel>
                <select
                  value={customsReason}
                  onChange={(e) => setCustomsReason(e.target.value)}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="">Selecciona un motivo…</option>
                  {CUSTOMS_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Descripción */}
            <div>
              <FieldLabel>Descripción</FieldLabel>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe la incidencia..."
                rows={4}
                className={`${selectClass} resize-none`}
                style={selectStyle}
              />
            </div>

            {/* Severidad */}
            <div>
              <FieldLabel>Severidad</FieldLabel>
              <div className="flex gap-2">
                {SEVERITIES.map(({ value, label, variant }) => {
                  const active = severity === value;
                  const tokens = SEMANTIC[variant];
                  return (
                    <button
                      key={value}
                      onClick={() => setSeverity(value)}
                      className="flex-1 border transition-colors"
                      style={{
                        borderRadius: "var(--radius-component)",
                        padding: "8px 0",
                        fontSize: 13,
                        fontWeight: 600,
                        backgroundColor: active ? tokens.bg : "var(--card-bg)",
                        borderColor: active ? tokens.border : "var(--fleet-border)",
                        color: active ? tokens.text : "var(--text-secondary)",
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Adjuntar evidencia */}
            <div>
              <FieldLabel>Adjuntar evidencia (opcional)</FieldLabel>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => setAttachment(e.target.files?.[0] ?? null)}
              />
              {attachment ? (
                <div
                  className="flex items-center justify-between gap-2 border"
                  style={{
                    borderColor: "var(--fleet-border)",
                    borderRadius: "var(--radius-component)",
                    padding: "8px 12px",
                  }}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Paperclip size={14} style={{ color: "var(--text-disabled)", flexShrink: 0 }} />
                    <span className="truncate" style={{ color: "var(--text-primary)", fontSize: 13 }}>
                      {attachment.name}
                    </span>
                  </span>
                  <button
                    onClick={() => setAttachment(null)}
                    aria-label="Quitar archivo"
                    className="grid shrink-0 place-items-center rounded-md"
                    style={{ color: "var(--text-secondary)", width: 24, height: 24 }}
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-1.5 border border-dashed transition-colors hover:bg-[var(--app-bg)]"
                  style={{
                    borderColor: "var(--fleet-border)",
                    borderRadius: "var(--radius-component)",
                    padding: "18px 12px",
                  }}
                >
                  <Paperclip size={16} style={{ color: "var(--text-disabled)" }} />
                  <span style={{ color: "var(--text-secondary)", fontSize: 12.5 }}>
                    Adjuntar archivo o foto
                  </span>
                </button>
              )}
            </div>

            {/* Usuario que registra — fijo, no editable */}
            <div
              className="flex items-center gap-2.5 border"
              style={{
                backgroundColor: "var(--app-bg)",
                borderColor: "var(--fleet-border)",
                borderRadius: "var(--radius-component)",
                padding: "10px 12px",
              }}
            >
              <span
                className="grid shrink-0 place-items-center rounded-full"
                style={{ width: 26, height: 26, backgroundColor: "var(--brand-blue-light)", color: "var(--brand-blue)" }}
              >
                <User size={13} />
              </span>
              <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                Registrado por: <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{SESSION_USER.name}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div
          className="flex items-center justify-end gap-2.5 px-6 py-4"
          style={{ borderTop: "1px solid var(--fleet-border)", flexShrink: 0 }}
        >
          <button
            onClick={onClose}
            className="rounded-md border transition-colors"
            style={{
              borderColor: "var(--fleet-border)",
              color: "var(--text-secondary)",
              backgroundColor: "transparent",
              padding: "9px 16px",
              fontSize: 13.5,
              fontWeight: 600,
              borderRadius: "var(--radius-component)",
            }}
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave}
            className="rounded-md transition-colors disabled:cursor-not-allowed"
            style={{
              backgroundColor: canSave ? "var(--brand-blue)" : "var(--fleet-border)",
              color: canSave ? "#fff" : "var(--text-disabled)",
              padding: "9px 18px",
              fontSize: 13.5,
              fontWeight: 600,
              borderRadius: "var(--radius-component)",
            }}
          >
            Guardar incidencia
          </button>
        </div>
      </div>
    </div>
  );
}
