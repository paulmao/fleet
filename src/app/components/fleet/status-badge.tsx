import { SEMANTIC, STATUSES, type StatusKey } from "../../data/fleet-config";

interface StatusBadgeProps {
  status: StatusKey;
}

/**
 * Shipment status badge — pill driven by the semantic palette.
 * Same pill shape as ModalityTag but a different color system, so the two
 * never get confused on the same card.
 */
export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, variant } = STATUSES[status];
  const { text, bg, border } = SEMANTIC[variant];

  return (
    <span
      className="inline-flex items-center rounded-full border px-2.5 py-1"
      style={{ backgroundColor: bg, borderColor: border, color: text }}
    >
      <span style={{ fontSize: 12, fontWeight: 500, lineHeight: 1 }}>{label}</span>
    </span>
  );
}
