import { useState } from "react";
import { Info } from "lucide-react";
import type { CourierInfo } from "../../../data/shipment-details";

const DISCLAIMER =
  "Parte de esta información es un supuesto de diseño y no representa normativa oficial de la DGA verificada.";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>{label}</div>
      <div className="mt-1" style={{ color: "var(--text-primary)", fontSize: 14, fontWeight: 500 }}>
        {value}
      </div>
    </div>
  );
}

const RUA_LABEL: Record<CourierInfo["ruaClass"], string> = {
  personal: "Personal",
  comercial: "Comercial",
};

/** Renders only for courier shipments. */
export function CourierSection({ courier }: { courier: CourierInfo }) {
  const [open, setOpen] = useState(false);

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
      <div className="mb-4 flex items-center gap-2">
        <h2 style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 600 }}>
          Información courier (régimen DGA)
        </h2>
        <span
          className="relative inline-flex"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          <button
            type="button"
            aria-label="Información sobre esta sección"
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            className="grid place-items-center rounded-full"
            style={{ color: "var(--text-disabled)" }}
          >
            <Info size={15} />
          </button>
          {open && (
            <span
              role="tooltip"
              className="absolute left-1/2 top-6 z-10 -translate-x-1/2"
              style={{
                width: 260,
                backgroundColor: "var(--state-neutral-bg)",
                border: "1px solid var(--state-neutral-border)",
                color: "var(--state-neutral-text)",
                borderRadius: "var(--radius-component)",
                padding: "8px 10px",
                fontSize: 12,
                lineHeight: 1.4,
                boxShadow: "none",
              }}
            >
              {DISCLAIMER}
            </span>
          )}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
        <Row label="Clasificación RUA" value={RUA_LABEL[courier.ruaClass]} />
        <Row label="Categoría" value={`Categoría ${courier.category}`} />
        {courier.retentionCause && <Row label="Causa de retención" value={courier.retentionCause} />}
        {courier.physicalLocation && (
          <Row label="Ubicación física" value={courier.physicalLocation} />
        )}
      </div>
    </section>
  );
}
