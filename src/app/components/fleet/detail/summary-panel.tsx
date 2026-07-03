import { MapPin, Clock, Package2, Activity, AlertTriangle, Plane, Ship } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getVehicle, type Shipment } from "../../../data/mock-shipments";
import type { ShipmentDetail } from "../../../data/shipment-details";
import { STATUSES } from "../../../data/fleet-config";

function Field({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-1.5">
        <Icon size={14} style={{ color: "var(--text-disabled)" }} />
        <span style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>{label}</span>
      </div>
      <div className="mt-1" style={{ color: "var(--text-primary)", fontSize: 14, fontWeight: 500 }}>
        {value}
      </div>
    </div>
  );
}

interface SummaryPanelProps {
  shipment: Shipment;
  detail: ShipmentDetail;
}

export function SummaryPanel({ shipment, detail }: SummaryPanelProps) {
  const hasAlert = shipment.attention && !!shipment.attentionReason;
  const vehicle = getVehicle(shipment);
  // Flight for air/courier, ship for sea.
  const VehicleIcon = shipment.modality === "sea" ? Ship : Plane;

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
      <h2 className="mb-4" style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 600 }}>
        Resumen
      </h2>

      <div className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-3">
        <Field icon={Activity} label="Estado actual" value={STATUSES[shipment.status].label} />
        <Field icon={MapPin} label="Ubicación" value={detail.currentLocation} />
        <Field
          icon={Clock}
          label="ETA"
          value={shipment.eta && shipment.eta.trim() ? shipment.eta : "Por confirmar"}
        />
        <Field icon={Package2} label="Tipo de carga" value={detail.cargoType} />
        {/* Vuelo (aéreo/courier) o Naviera (marítimo) — condicional, nunca ambos. */}
        {vehicle && <Field icon={VehicleIcon} label={vehicle.label} value={vehicle.value} />}
      </div>

      {/* Active alerts — same lateral color-band pattern as the dashboard. */}
      {hasAlert && (
        <div
          className="mt-4"
          style={{
            backgroundColor: "var(--state-error-bg)",
            borderLeft: "3px solid var(--state-error-border)",
            borderRadius: "var(--radius-component)",
            padding: "10px 12px",
          }}
        >
          <div className="flex items-center gap-1.5">
            <AlertTriangle size={14} style={{ color: "var(--state-error-text)" }} />
            <span style={{ color: "var(--state-error-text)", fontSize: 13, fontWeight: 600 }}>
              Alertas activas
            </span>
          </div>
          <div className="mt-1" style={{ color: "var(--text-primary)", fontSize: 13 }}>
            {shipment.attentionReason}
          </div>
        </div>
      )}
    </section>
  );
}
