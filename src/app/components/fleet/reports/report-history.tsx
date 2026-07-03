import { Download, History, Trash2 } from "lucide-react";
import type { ReportHistoryEntry } from "../../../data/reports-data";
import { toCSV, downloadFile, removeReportHistoryEntry } from "../../../data/reports-data";

function slug(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

interface ReportHistoryProps {
  entries: ReportHistoryEntry[];
  onChange: () => void;
}

export function ReportHistory({ entries, onChange }: ReportHistoryProps) {
  return (
    <section
      className="border"
      style={{
        backgroundColor: "var(--app-bg)",
        borderColor: "var(--fleet-border)",
        borderRadius: "var(--radius-card)",
        padding: 20,
      }}
    >
      <div className="mb-4 flex items-center gap-2">
        <History size={16} style={{ color: "var(--text-secondary)" }} />
        <h2 style={{ color: "var(--text-primary)", fontSize: 15, fontWeight: 600 }}>
          Historial de reportes
        </h2>
      </div>

      {entries.length === 0 ? (
        <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>
          Todavía no se han generado reportes.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-3 border"
              style={{
                backgroundColor: "var(--card-bg)",
                borderColor: "var(--fleet-border)",
                borderRadius: "var(--radius-component)",
                padding: "10px 14px",
              }}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span style={{ color: "var(--text-primary)", fontSize: 13.5, fontWeight: 600 }}>
                    {entry.typeLabel}
                  </span>
                  <span style={{ color: "var(--text-disabled)", fontSize: 12 }}>·</span>
                  <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{entry.generatedAt}</span>
                  <span style={{ color: "var(--text-disabled)", fontSize: 12 }}>·</span>
                  <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{entry.user}</span>
                </div>
                <div className="mt-0.5 truncate" style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                  {entry.filtersSummary}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  onClick={() =>
                    downloadFile(
                      toCSV(entry.result),
                      "text/csv;charset=utf-8",
                      `${slug(entry.typeLabel)}-${entry.id}.csv`,
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border transition-colors"
                  style={{
                    borderColor: "var(--brand-blue)",
                    color: "var(--brand-blue)",
                    backgroundColor: "transparent",
                    padding: "6px 12px",
                    fontSize: 12.5,
                    fontWeight: 600,
                    borderRadius: "var(--radius-component)",
                  }}
                >
                  <Download size={13} />
                  Descargar
                </button>
                <button
                  onClick={() => {
                    removeReportHistoryEntry(entry.id);
                    onChange();
                  }}
                  aria-label="Eliminar del historial"
                  className="grid place-items-center rounded-md border transition-colors"
                  style={{
                    borderColor: "var(--fleet-border)",
                    color: "var(--text-secondary)",
                    width: 30,
                    height: 30,
                    borderRadius: "var(--radius-component)",
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
