import { useEffect } from "react";
import { X } from "lucide-react";
import { SEMANTIC, STATUSES } from "../../../data/fleet-config";
import type { StatusHistoryEntry } from "../../../data/shipment-details";

interface HistoryModalProps {
  open: boolean;
  onClose: () => void;
  tracking: string;
  history: StatusHistoryEntry[];
}

export function HistoryModal({ open, onClose, tracking, history }: HistoryModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  // Most recent first.
  const items = [...history].reverse();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(31,36,33,0.45)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Historial de estados"
    >
      <div
        className="w-full max-w-md"
        style={{
          backgroundColor: "var(--card-bg)",
          borderRadius: "var(--radius-card)",
          border: "1px solid var(--fleet-border)",
          maxHeight: "80vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: "1px solid var(--fleet-border)" }}
        >
          <div>
            <h3 style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 600 }}>
              Historial de estados
            </h3>
            <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>{tracking}</div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="grid place-items-center rounded-md"
            style={{ color: "var(--text-secondary)", width: 32, height: 32 }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-5">
          <ol className="relative" style={{ marginLeft: 6 }}>
            {items.map((entry, i) => {
              const cfg = STATUSES[entry.status];
              const dotColor = SEMANTIC[cfg.variant].border;
              const isLast = i === items.length - 1;
              const isCurrent = i === 0;
              return (
                <li key={`${entry.status}-${i}`} className="relative flex gap-3 pb-5">
                  {/* connecting line */}
                  {!isLast && (
                    <span
                      className="absolute"
                      style={{
                        left: 5,
                        top: 14,
                        bottom: 0,
                        width: 2,
                        backgroundColor: "var(--fleet-border)",
                      }}
                    />
                  )}
                  <span
                    className="relative z-10 mt-1 shrink-0 rounded-full"
                    style={{
                      width: 12,
                      height: 12,
                      backgroundColor: dotColor,
                      border: "2px solid var(--card-bg)",
                      boxShadow: isCurrent ? `0 0 0 3px ${SEMANTIC[cfg.variant].bg}` : "none",
                    }}
                  />
                  <div>
                    <div
                      style={{
                        color: "var(--text-primary)",
                        fontSize: 14,
                        fontWeight: isCurrent ? 600 : 500,
                      }}
                    >
                      {cfg.label}
                    </div>
                    <div className="mt-0.5" style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                      {entry.timestamp}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
