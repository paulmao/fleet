import type { Shipment } from "../../data/mock-shipments";
import { ShipmentRow } from "./shipment-row";

export function ShipmentList({ shipments }: { shipments: Shipment[] }) {
  // Surface attention shipments first so the most urgent is seen in <5s (RU-02).
  const sorted = [...shipments].sort((a, b) => Number(b.attention) - Number(a.attention));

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
      <div className="mb-3 flex items-center justify-between">
        <h2 style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 600 }}>
          Envíos activos
        </h2>
        <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>
          {shipments.length} envíos
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        {sorted.map((s) => (
          <ShipmentRow key={s.id} shipment={s} />
        ))}
        {sorted.length === 0 && (
          <div style={{ color: "var(--text-secondary)", fontSize: 13, padding: "16px 0" }}>
            No hay envíos para esta modalidad.
          </div>
        )}
      </div>
    </section>
  );
}
