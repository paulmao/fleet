import type { Shipment } from "../../data/mock-shipments";
import { Maximize2 } from "lucide-react";
import { ShipmentMapCore } from "./map/shipment-map-core";

interface LiveMapProps {
  /** Already filtered by the shared modality filter above. */
  shipments: Shipment[];
  onExpand: () => void;
}

export function LiveMap({ shipments, onExpand }: LiveMapProps) {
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
          Mapa en vivo
        </h2>
        <button
          onClick={onExpand}
          className="inline-flex items-center gap-1.5 rounded-md border transition-colors"
          style={{
            borderColor: "var(--fleet-border)",
            color: "var(--text-secondary)",
            backgroundColor: "var(--card-bg)",
            padding: "6px 10px",
            fontSize: 12,
            fontWeight: 500,
            borderRadius: "var(--radius-component)",
          }}
        >
          <Maximize2 size={13} />
          Expandir mapa
        </button>
      </div>

      <ShipmentMapCore shipments={shipments} center={[18.9, -70.4]} zoom={7} />
    </section>
  );
}
