import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import type { ReactNode } from "react";

interface IndicatorCardProps {
  title: string;
  reportHref?: string;
  /** Shown next to the title, e.g. an extra local filter (Sucursal). */
  extra?: ReactNode;
  children: ReactNode;
}

export function IndicatorCard({ title, reportHref, extra, children }: IndicatorCardProps) {
  return (
    <section
      className="border"
      style={{
        backgroundColor: "var(--card-bg)",
        borderColor: "var(--fleet-border)",
        borderRadius: "var(--radius-card)",
        padding: 18,
      }}
    >
      <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
        <h2 style={{ color: "var(--text-primary)", fontSize: 14.5, fontWeight: 600 }}>{title}</h2>
        {reportHref && (
          <Link
            to={reportHref}
            className="inline-flex shrink-0 items-center gap-1 transition-colors"
            style={{ color: "var(--brand-blue)", fontSize: 12, fontWeight: 600 }}
          >
            Ver reporte completo
            <ArrowRight size={12} />
          </Link>
        )}
      </div>

      {extra && <div className="mb-3 mt-2">{extra}</div>}

      <div className={extra ? "" : "mt-3"}>{children}</div>
    </section>
  );
}
