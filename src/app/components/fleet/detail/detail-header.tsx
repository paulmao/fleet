import { History } from "lucide-react";
import type { Shipment } from "../../../data/mock-shipments";
import { ModalityTag } from "../modality-tag";
import { StatusBadge } from "../status-badge";

interface DetailHeaderProps {
  shipment: Shipment;
  onOpenHistory: () => void;
}

export function DetailHeader({ shipment, onOpenHistory }: DetailHeaderProps) {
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
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>
            Número de guía
          </div>
          <div
            style={{ color: "var(--text-primary)", fontSize: 28, fontWeight: 700, letterSpacing: "-0.01em" }}
          >
            {shipment.tracking}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <ModalityTag modality={shipment.modality} />
            <StatusBadge status={shipment.status} />
          </div>
        </div>

        <button
          onClick={onOpenHistory}
          className="inline-flex items-center gap-2 rounded-md border transition-colors"
          style={{
            borderColor: "var(--brand-blue)",
            color: "var(--brand-blue)",
            backgroundColor: "transparent",
            padding: "8px 14px",
            fontSize: 13,
            fontWeight: 600,
            borderRadius: "var(--radius-component)",
          }}
        >
          <History size={15} />
          Ver historial completo
        </button>
      </div>
    </section>
  );
}
