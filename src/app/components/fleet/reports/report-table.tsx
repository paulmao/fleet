import type { ReportColumn, ReportResult } from "../../../data/reports-data";
import { SEMANTIC, type ModalityKey, type StatusKey, type SemanticVariant } from "../../../data/fleet-config";
import { ModalityTag } from "../modality-tag";
import { StatusBadge } from "../status-badge";

const INCIDENT_STATUS_VARIANT: Record<string, SemanticVariant> = {
  Abierta: "error",
  "En proceso": "warning",
  Resuelta: "success",
};

function IncidentStatusBadge({ status }: { status: string }) {
  const variant = INCIDENT_STATUS_VARIANT[status] ?? "neutral";
  const { text, bg, border } = SEMANTIC[variant];
  return (
    <span
      className="inline-flex items-center rounded-full border px-2.5 py-1"
      style={{ backgroundColor: bg, borderColor: border, color: text, fontSize: 12, fontWeight: 500 }}
    >
      {status}
    </span>
  );
}

function renderCell(col: ReportColumn, value: string) {
  if (col.kind === "modality") return <ModalityTag modality={value as ModalityKey} size="sm" />;
  if (col.kind === "status") return <StatusBadge status={value as StatusKey} />;
  if (col.kind === "incidentStatus") return <IncidentStatusBadge status={value} />;
  return <span style={{ color: "var(--text-primary)", fontSize: 13 }}>{value}</span>;
}

export function ReportTable({ columns, rows }: ReportResult) {
  if (rows.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center"
        style={{ padding: "40px 24px", color: "var(--text-secondary)", fontSize: 13.5 }}
      >
        No hay datos para los filtros seleccionados.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse" style={{ fontSize: 13 }}>
        <thead>
          <tr style={{ backgroundColor: "var(--app-bg)", borderBottom: "1px solid var(--fleet-border)" }}>
            {columns.map((col) => (
              <th
                key={col.key}
                className={col.align === "right" ? "text-right" : "text-left"}
                style={{ color: "var(--text-secondary)", fontWeight: 500, padding: "8px 12px", whiteSpace: "nowrap" }}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ borderTop: i === 0 ? "none" : "1px solid var(--fleet-border)" }}>
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={col.align === "right" ? "text-right" : "text-left"}
                  style={{ padding: "9px 12px", whiteSpace: "nowrap" }}
                >
                  {renderCell(col, row[col.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
