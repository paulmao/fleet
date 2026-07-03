import { MODALITIES, type ModalityKey } from "../../data/fleet-config";

interface ModalityTagProps {
  modality: ModalityKey;
  size?: "sm" | "md";
}

/**
 * Modality tag — pill with icon + fill + border, all in the modality color family.
 * Visually distinct from StatusBadge (semantic palette).
 */
export function ModalityTag({ modality, size = "md" }: ModalityTagProps) {
  const { label, Icon, color, bg, text } = MODALITIES[modality];
  const dense = size === "sm";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${
        dense ? "px-2 py-0.5" : "px-2.5 py-1"
      }`}
      style={{ backgroundColor: bg, borderColor: color, color: text }}
    >
      <Icon size={dense ? 12 : 14} style={{ color }} strokeWidth={2.25} />
      <span style={{ fontSize: dense ? 12 : 13, fontWeight: 500, lineHeight: 1 }}>
        {label}
      </span>
    </span>
  );
}
