import { MODALITIES, MODALITY_ORDER, type ModalityKey } from "../../data/fleet-config";

export type ModalityFilterValue = ModalityKey | "all";

interface ModalityFilterProps {
  value: ModalityFilterValue;
  onChange: (value: ModalityFilterValue) => void;
  size?: "sm" | "md";
}

/** Reusable modality chip row (Todos + 4 modalities). Used above the list and the map. */
export function ModalityFilter({ value, onChange, size = "md" }: ModalityFilterProps) {
  const dense = size === "sm";
  const pad = dense ? "px-2.5 py-1" : "px-3 py-1.5";
  const fs = dense ? 12 : 13;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() => onChange("all")}
        className={`inline-flex items-center rounded-full border ${pad} transition-colors`}
        style={
          value === "all"
            ? { backgroundColor: "var(--brand-blue)", borderColor: "var(--brand-blue)", color: "#fff" }
            : { backgroundColor: "var(--card-bg)", borderColor: "var(--fleet-border)", color: "var(--text-secondary)" }
        }
      >
        <span style={{ fontSize: fs, fontWeight: 500, lineHeight: 1 }}>Todos</span>
      </button>

      {MODALITY_ORDER.map((key) => {
        const { label, Icon, color, bg, text } = MODALITIES[key];
        const active = value === key;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`inline-flex items-center gap-1.5 rounded-full border ${pad} transition-colors`}
            style={
              active
                ? { backgroundColor: bg, borderColor: color, color: text }
                : { backgroundColor: "var(--card-bg)", borderColor: "var(--fleet-border)", color: "var(--text-secondary)" }
            }
          >
            <Icon size={dense ? 12 : 14} style={{ color: active ? color : "var(--text-disabled)" }} strokeWidth={2.25} />
            <span style={{ fontSize: fs, fontWeight: 500, lineHeight: 1 }}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
