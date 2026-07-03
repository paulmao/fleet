import { ArrowRight, Clock, AlertTriangle, Plane, Ship } from "lucide-react";
import { useNavigate } from "react-router";
import { getVehicle, type Shipment } from "../../data/mock-shipments";
import { ModalityTag } from "./modality-tag";
import { StatusBadge } from "./status-badge";

export function ShipmentRow({ shipment }: { shipment: Shipment }) {
  const { id, tracking, modality, status, origin, destination, eta, attention, attentionReason } =
    shipment;
  const navigate = useNavigate();
  const vehicle = getVehicle(shipment);
  const VehicleIcon = modality === "sea" ? Ship : Plane;

  return (
    <div
      className={`border cursor-pointer transition-colors hover:border-[var(--brand-blue)] ${
        attention ? "border-[var(--state-error-border)]" : "border-[var(--fleet-border)]"
      }`}
      role="link"
      tabIndex={0}
      onClick={() => navigate(`/shipment/${id}`)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigate(`/shipment/${id}`);
        }
      }}
      style={{
        backgroundColor: "var(--card-bg)",
        borderRadius: "var(--radius-component)",
        // Subtle emphasis for urgent rows (RU-02), via color not shadow.
        boxShadow: attention ? "inset 3px 0 0 0 var(--state-error-border)" : "none",
        padding: "12px 14px",
      }}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ModalityTag modality={modality} />

        <span style={{ color: "var(--text-primary)", fontSize: 14, fontWeight: 600 }}>
          {tracking}
        </span>

        <StatusBadge status={status} />

        <div className="ml-auto flex items-center gap-2" style={{ color: "var(--text-secondary)" }}>
          <span style={{ fontSize: 13 }}>{origin}</span>
          <ArrowRight size={14} style={{ color: "var(--text-disabled)" }} />
          <span style={{ fontSize: 13 }}>{destination}</span>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="flex items-center gap-1.5">
          {attention ? (
            <>
              <AlertTriangle size={13} style={{ color: "var(--state-error-text)" }} />
              <span style={{ color: "var(--state-error-text)", fontSize: 12, fontWeight: 500 }}>
                {attentionReason}
              </span>
            </>
          ) : (
            <>
              <Clock size={13} style={{ color: "var(--text-disabled)" }} />
              <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{eta}</span>
            </>
          )}
        </div>

        {/* Vuelo (aéreo/courier) o Naviera (marítimo). */}
        {vehicle && (
          <div className="flex items-center gap-1.5">
            <span style={{ color: "var(--text-disabled)", fontSize: 12 }}>·</span>
            <VehicleIcon size={13} style={{ color: "var(--text-disabled)" }} />
            <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{vehicle.value}</span>
          </div>
        )}
      </div>
    </div>
  );
}
