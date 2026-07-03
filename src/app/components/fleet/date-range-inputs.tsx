import type { DateRange } from "../../data/date-utils";

const inputStyle = {
  backgroundColor: "var(--card-bg)",
  borderColor: "var(--fleet-border)",
  color: "var(--text-primary)",
  borderRadius: "var(--radius-component)",
  padding: "7px 10px",
  fontSize: 13,
};

export function DateRangeInputs({ value, onChange }: { value: DateRange; onChange: (v: DateRange) => void }) {
  const invalid = !!value.from && !!value.to && value.from > value.to;
  return (
    <div>
      <div className="flex items-center gap-2">
        <input
          type="date"
          value={value.from}
          onChange={(e) => onChange({ ...value, from: e.target.value })}
          className="border outline-none"
          style={{ ...inputStyle, borderColor: invalid ? "var(--state-error-border)" : inputStyle.borderColor }}
        />
        <span style={{ color: "var(--text-disabled)", fontSize: 12 }}>a</span>
        <input
          type="date"
          value={value.to}
          onChange={(e) => onChange({ ...value, to: e.target.value })}
          className="border outline-none"
          style={{ ...inputStyle, borderColor: invalid ? "var(--state-error-border)" : inputStyle.borderColor }}
        />
      </div>
      {invalid && (
        <div className="mt-1.5" style={{ color: "var(--state-error-text)", fontSize: 11.5 }}>
          "Desde" es posterior a "Hasta" — no habrá resultados en ese rango.
        </div>
      )}
    </div>
  );
}
