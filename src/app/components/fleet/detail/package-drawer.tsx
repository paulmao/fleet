import { useEffect } from "react";
import { X, ExternalLink } from "lucide-react";
import { Link } from "react-router";
import type { Package } from "../../../data/shipment-details";
import type { ModalityKey, StatusKey } from "../../../data/fleet-config";

// ─── Timestamp pool shared by both variants ───────────────────────────────────
const T = [
  "27 jun · 16:10",
  "28 jun · 07:45",
  "28 jun · 09:30",
  "29 jun · 06:20",
  "01 jul · 09:05",
  "01 jul · 14:00",
  "02 jul · 10:30",
  "02 jul · 15:20",
  "02 jul · 17:00",
  "03 jul · 09:30",
];

// ─── Types ────────────────────────────────────────────────────────────────────
interface TimelineStep {
  label: string;
  sublabel?: string;
  done: boolean;
  current?: boolean;
  timestamp?: string;
  lotGuideLink?: string;
}

// ─── Air/Sea linear timeline (9 steps) ───────────────────────────────────────
const AIR_SEA_STEPS = [
  "Recibido en origen",
  "Documentado",
  "Manifestado",
  "En tránsito",
  "Arribado",
  "En revisión aduanera",
  "Despachado",
  "En reparto",
  "Entregado",
];

// Map shipment status → how many steps are done in the air/sea flow.
const AIR_SEA_DONE: Partial<Record<StatusKey, number>> = {
  documented: 1,
  manifested: 2,
  inTransit: 3,
  arrived: 4,
  customsReview: 5,
  heldDelayed: 5,
  outForDelivery: 7,
  delivered: 8,
  incident: 3,
};

function buildAirSeaSteps(status: StatusKey): TimelineStep[] {
  const done = AIR_SEA_DONE[status] ?? 3;
  return AIR_SEA_STEPS.map((label, i) => ({
    label,
    done: i <= done,
    current: i === done,
    timestamp: i <= done ? T[i] : undefined,
  }));
}

// ─── Courier timeline ─────────────────────────────────────────────────────────
// Steps before the fork.
const COURIER_PRE_FORK = [
  { label: "Recibido en origen", sublabel: "Se asigna el tracking del paquete" },
  { label: "Documentado", sublabel: "AWB + factura comercial adjuntos" },
  { label: "Manifestado", sublabel: "Transmitido a DGA" },
  { label: "En tránsito" },
  { label: "Arribado", sublabel: "En proceso de clareo DGA" },
];

// Steps after the fork.
const COURIER_POST_FORK = [
  "Consolidado en guía de lote",
  "En tránsito a sucursal",
  "Disponible / en reparto",
  "Entregado",
];

// Map shipment status → how many PRE-FORK steps are done.
const COURIER_PRE_DONE: Partial<Record<StatusKey, number>> = {
  documented: 1,
  manifested: 2,
  inTransit: 3,
  arrived: 4,
  customsReview: 4,
  heldDelayed: 4,
  outForDelivery: 4,
  delivered: 4,
};

// Map shipment status → how many POST-FORK steps are done (after the fork step).
const COURIER_POST_DONE: Partial<Record<StatusKey, number>> = {
  customsReview: -1,
  heldDelayed: -1,
  outForDelivery: 1,
  delivered: 3,
};

function buildCourierPreSteps(status: StatusKey): TimelineStep[] {
  const done = COURIER_PRE_DONE[status] ?? 3;
  return COURIER_PRE_FORK.map(({ label, sublabel }, i) => ({
    label,
    sublabel,
    done: i <= done,
    current: i === done && (COURIER_POST_DONE[status] ?? -2) < 0,
    timestamp: i <= done ? T[i] : undefined,
  }));
}

function buildCourierPostSteps(status: StatusKey, lotGuideId?: string): TimelineStep[] {
  const done = COURIER_POST_DONE[status] ?? -1;
  return COURIER_POST_FORK.map((label, i) => ({
    label,
    done: i <= done,
    current: i === done,
    timestamp: i <= done ? T[5 + i] : undefined,
    lotGuideLink: i === 0 && lotGuideId ? lotGuideId : undefined,
  }));
}

// ─── Shared dot + line rendering ──────────────────────────────────────────────
function Dot({ done, current }: { done: boolean; current?: boolean }) {
  return (
    <span
      className="relative z-10 mt-0.5 shrink-0 rounded-full"
      style={{
        width: 12,
        height: 12,
        backgroundColor: done ? "var(--state-success-border)" : "var(--fleet-border)",
        border: "2px solid var(--card-bg)",
        boxShadow: current && done ? "0 0 0 3px var(--state-success-bg)" : "none",
        display: "block",
      }}
    />
  );
}

function StepRow({
  step,
  isLast,
  withLine = true,
}: {
  step: TimelineStep;
  isLast: boolean;
  withLine?: boolean;
}) {
  return (
    <li className="relative flex gap-3" style={{ paddingBottom: isLast ? 0 : 20 }}>
      {withLine && !isLast && (
        <span
          className="absolute"
          style={{ left: 5, top: 13, bottom: 0, width: 2, backgroundColor: "var(--fleet-border)" }}
        />
      )}
      <Dot done={step.done} current={step.current} />
      <div>
        <div
          style={{
            color: step.done ? "var(--text-primary)" : "var(--text-disabled)",
            fontSize: 13,
            fontWeight: step.current ? 600 : 400,
          }}
        >
          {step.label}
        </div>
        {step.sublabel && (
          <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>{step.sublabel}</div>
        )}
        {step.timestamp && (
          <div style={{ color: "var(--text-secondary)", fontSize: 12, marginTop: 1 }}>
            {step.timestamp}
          </div>
        )}
        {step.lotGuideLink && (
          <Link
            to={`/lot/${step.lotGuideLink}`}
            className="mt-1 inline-flex items-center gap-1"
            style={{ color: "var(--brand-blue)", fontSize: 12, fontWeight: 600 }}
          >
            Ver guía de lote
            <ExternalLink size={11} />
          </Link>
        )}
      </div>
    </li>
  );
}

// ─── Courier fork block ───────────────────────────────────────────────────────
function CourierFork({
  path,
  status,
}: {
  path: "A" | "B";
  status: StatusKey;
}) {
  const forkResolved =
    status === "outForDelivery" || status === "delivered";
  const atClearance =
    status === "arrived" || status === "customsReview" || status === "heldDelayed";

  // Path A side: "Despachado — sin objeción"
  const pathADone = path === "A" && forkResolved;
  const pathAActive = path === "A";

  // Path B side: "Retenido" → "Despachado"
  const pathBActive = path === "B";
  const retentionDone = path === "B" && (status === "customsReview" || status === "heldDelayed" || forkResolved);
  const pathBDispatchDone = path === "B" && forkResolved;

  return (
    <li className="relative" style={{ paddingBottom: 20 }}>
      {/* Vertical connector in from top */}
      <span
        className="absolute"
        style={{ left: 5, top: 0, height: 12, width: 2, backgroundColor: "var(--fleet-border)" }}
      />

      {/* Decision label */}
      <div style={{ paddingLeft: 24, paddingBottom: 8 }}>
        <span
          className="inline-flex items-center rounded-full border px-2.5 py-0.5"
          style={{
            backgroundColor: atClearance && !forkResolved ? "var(--state-info-bg)" : "var(--app-bg)",
            borderColor: atClearance && !forkResolved ? "var(--state-info-border)" : "var(--fleet-border)",
            color: atClearance && !forkResolved ? "var(--state-info-text)" : "var(--text-secondary)",
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          Punto de decisión — revisión DGA
        </span>
      </div>

      {/* Two-column fork */}
      <div className="ml-6 grid grid-cols-2 gap-2">
        {/* ── Path A ── */}
        <div
          className="rounded-md border p-2.5"
          style={{
            borderColor: pathAActive ? "var(--state-success-border)" : "var(--fleet-border)",
            backgroundColor: pathAActive ? "var(--state-success-bg)" : "var(--app-bg)",
            opacity: pathAActive ? 1 : 0.45,
          }}
        >
          <div style={{ color: "var(--text-secondary)", fontSize: 11, fontWeight: 500, marginBottom: 6 }}>
            Camino A
          </div>
          <div className="flex items-start gap-2">
            <Dot done={pathADone} current={pathAActive && !pathADone} />
            <div>
              <div
                style={{ color: "var(--text-primary)", fontSize: 12, fontWeight: pathAActive ? 600 : 400 }}
              >
                Despachado
              </div>
              <div style={{ color: "var(--text-secondary)", fontSize: 11 }}>Sin objeción</div>
              {pathADone && (
                <div style={{ color: "var(--text-secondary)", fontSize: 11, marginTop: 2 }}>{T[5]}</div>
              )}
            </div>
          </div>
        </div>

        {/* ── Path B ── */}
        <div
          className="rounded-md border p-2.5"
          style={{
            borderColor: pathBActive ? "var(--state-warning-border)" : "var(--fleet-border)",
            backgroundColor: pathBActive ? "var(--state-warning-bg)" : "var(--app-bg)",
            opacity: pathBActive ? 1 : 0.45,
          }}
        >
          <div style={{ color: "var(--text-secondary)", fontSize: 11, fontWeight: 500, marginBottom: 6 }}>
            Camino B
          </div>
          {/* Retention step */}
          <div className="flex items-start gap-2" style={{ marginBottom: 6 }}>
            <Dot done={retentionDone} current={pathBActive && !retentionDone} />
            <div>
              <div style={{ color: "var(--text-primary)", fontSize: 12, fontWeight: pathBActive ? 600 : 400 }}>
                Retenido
              </div>
              <span
                className="mt-1 inline-flex items-center rounded-full border px-2 py-0.5"
                style={{
                  backgroundColor: "var(--state-warning-bg)",
                  borderColor: "var(--state-warning-border)",
                  color: "var(--state-warning-text)",
                  fontSize: 10,
                  fontWeight: 600,
                }}
              >
                RUA incompleto
              </span>
              {retentionDone && (
                <div style={{ color: "var(--text-secondary)", fontSize: 11, marginTop: 2 }}>{T[5]}</div>
              )}
            </div>
          </div>
          {/* Resolved dispatch */}
          <div className="flex items-start gap-2" style={{ paddingLeft: 2 }}>
            <span
              className="shrink-0 rounded-full"
              style={{
                width: 8,
                height: 8,
                marginTop: 4,
                backgroundColor: pathBDispatchDone ? "var(--state-success-border)" : "var(--fleet-border)",
                display: "block",
              }}
            />
            <div>
              <div
                style={{
                  color: pathBDispatchDone ? "var(--text-primary)" : "var(--text-disabled)",
                  fontSize: 12,
                  fontWeight: pathBDispatchDone ? 600 : 400,
                }}
              >
                Despachado
              </div>
              <div style={{ color: "var(--text-secondary)", fontSize: 11 }}>Una vez resuelto</div>
              {pathBDispatchDone && (
                <div style={{ color: "var(--text-secondary)", fontSize: 11, marginTop: 2 }}>{T[6]}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Vertical connector out to bottom */}
      <span
        className="absolute"
        style={{ left: 5, bottom: 0, height: 12, width: 2, backgroundColor: "var(--fleet-border)" }}
      />
    </li>
  );
}

// ─── Main drawer ──────────────────────────────────────────────────────────────
interface PackageDrawerProps {
  pkg: Package | null;
  modality: ModalityKey;
  shipmentStatus: StatusKey;
  onClose: () => void;
}

export function PackageDrawer({ pkg, modality, shipmentStatus, onClose }: PackageDrawerProps) {
  const open = !!pkg;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const isCourier = modality === "courier";
  const preSteps = buildCourierPreSteps(shipmentStatus);
  const postSteps = pkg ? buildCourierPostSteps(shipmentStatus, pkg.lotGuideId) : [];
  const airSeaSteps = buildAirSeaSteps(shipmentStatus);

  return (
    <>
      <div
        className="fixed inset-0 z-40 transition-opacity"
        style={{
          backgroundColor: "rgba(31,36,33,0.4)",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
        }}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col transition-transform"
        style={{
          backgroundColor: "var(--card-bg)",
          borderLeft: "1px solid var(--fleet-border)",
          transform: open ? "translateX(0)" : "translateX(100%)",
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Detalle de paquete"
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 px-5 py-4"
          style={{ borderBottom: "1px solid var(--fleet-border)" }}
        >
          <div>
            <div style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>
              Detalle de paquete
            </div>
            <h3
              style={{
                color: "var(--text-primary)",
                fontSize: 17,
                fontWeight: 700,
                letterSpacing: "-0.01em",
              }}
            >
              {pkg?.packageCode}
            </h3>
            <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>{pkg?.clientName}</div>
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
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {pkg && (
            <>
              {/* Package fields */}
              <div
                className="mb-5 grid grid-cols-2 gap-3 border"
                style={{
                  borderColor: "var(--fleet-border)",
                  borderRadius: "var(--radius-component)",
                  padding: "12px 14px",
                }}
              >
                {(
                  [
                    ["Código cliente", pkg.clientCode],
                    ["Descripción", pkg.description],
                    ["Cantidad / Peso", pkg.quantity],
                    ["Valor FOB", pkg.fobValue],
                  ] as [string, string][]
                ).map(([label, value]) => (
                  <div key={label}>
                    <div style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>
                      {label}
                    </div>
                    <div
                      className="mt-0.5"
                      style={{ color: "var(--text-primary)", fontSize: 13, fontWeight: 500 }}
                    >
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Timeline heading */}
              <h4
                style={{ color: "var(--text-primary)", fontSize: 14, fontWeight: 600, marginBottom: 16 }}
              >
                Historial del paquete
              </h4>

              {isCourier ? (
                /* ─── Courier variant with fork ──────────────────────────────── */
                <ol style={{ listStyle: "none", padding: 0 }}>
                  {preSteps.map((step) => (
                    <StepRow
                      key={step.label}
                      step={step}
                      isLast={false}
                      withLine
                    />
                  ))}
                  <CourierFork
                    path={pkg.courierPath ?? "A"}
                    status={shipmentStatus}
                  />
                  {postSteps.map((step, i) => (
                    <StepRow
                      key={step.label}
                      step={step}
                      isLast={i === postSteps.length - 1}
                      withLine
                    />
                  ))}
                </ol>
              ) : (
                /* ─── Air / Sea simplified linear timeline ───────────────────── */
                <ol style={{ listStyle: "none", padding: 0 }}>
                  {airSeaSteps.map((step, i) => (
                    <StepRow key={step.label} step={step} isLast={i === airSeaSteps.length - 1} />
                  ))}
                </ol>
              )}
            </>
          )}
        </div>
      </aside>
    </>
  );
}
