import { ExternalLink } from "lucide-react";
import type { Shipment } from "../../../data/mock-shipments";
import { ShipmentMapCore } from "../map/shipment-map-core";

/** Detail mini-map: same visual map as the dashboard but for a single shipment,
 *  pre-focused on its current position and without modality filter chips. */
export function MiniMap({ shipment, onExpand }: { shipment: Shipment; onExpand: () => void }) {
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
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 600 }}>
          Ubicación actual
        </h2>
        <button
          onClick={onExpand}
          className="inline-flex items-center gap-1.5 rounded-md border transition-colors"
          style={{
            borderColor: "var(--brand-blue)",
            color: "var(--brand-blue)",
            backgroundColor: "transparent",
            padding: "6px 10px",
            fontSize: 12,
            fontWeight: 600,
            borderRadius: "var(--radius-component)",
          }}
        >
          <ExternalLink size={13} />
          Ver en mapa completo
        </button>
      </div>

      <ShipmentMapCore shipments={[shipment]} center={[shipment.lat, shipment.lng]} zoom={8} height={240} />
    </section>
  );
}
