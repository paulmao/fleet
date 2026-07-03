import { FileText, Eye, Download } from "lucide-react";
import type { DocumentItem } from "../../../data/shipment-details";

export function DocumentsSection({ documents }: { documents: DocumentItem[] }) {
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
        Documentos asociados
      </h2>

      <div className="flex flex-col gap-2">
        {documents.map((doc) => (
          <div
            key={doc.kind}
            className="flex items-center justify-between gap-3 border"
            style={{
              borderColor: "var(--fleet-border)",
              borderRadius: "var(--radius-component)",
              padding: "10px 12px",
            }}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="grid shrink-0 place-items-center rounded-md"
                style={{ backgroundColor: "var(--brand-blue-light)", color: "var(--brand-blue)", width: 32, height: 32 }}
              >
                <FileText size={16} />
              </span>
              <div className="min-w-0">
                <div className="truncate" style={{ color: "var(--text-primary)", fontSize: 14, fontWeight: 500 }}>
                  {doc.name}
                </div>
                <div className="truncate" style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                  {doc.uploadedAt} · {doc.uploadedBy}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                aria-label="Ver documento"
                className="grid place-items-center rounded-md transition-colors"
                style={{ color: "var(--text-secondary)", width: 32, height: 32 }}
              >
                <Eye size={16} />
              </button>
              <button
                aria-label="Descargar documento"
                className="grid place-items-center rounded-md transition-colors"
                style={{ color: "var(--text-secondary)", width: 32, height: 32 }}
              >
                <Download size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
