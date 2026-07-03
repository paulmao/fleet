import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, MapPin, Clock, Navigation } from "lucide-react";
import { getLotGuide, getLotGuideStatusTokens } from "../../../data/mock-lot-guides";
import { LotGuideMap } from "./lot-guide-map";

const DONE_COLOR = "var(--state-success-border)";
const PENDING_COLOR = "var(--fleet-border)";

export function LotGuidePage() {
  const { id } = useParams();
  const guide = useMemo(() => getLotGuide(id ?? ""), [id]);
  const statusTokens = getLotGuideStatusTokens(guide.status);

  return (
    <main className="mx-auto w-full max-w-[720px] px-4 py-5 md:px-6">
      <Link
        to={-1 as unknown as string}
        className="mb-4 inline-flex items-center gap-1.5"
        style={{ color: "var(--text-secondary)", fontSize: 13, fontWeight: 500 }}
      >
        <ArrowLeft size={15} />
        Volver al detalle del paquete
      </Link>

      {/* Header */}
      <section
        className="mb-4 border"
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
              Guía de lote — consolidación interna courier
            </div>
            <div
              style={{
                color: "var(--text-primary)",
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: "-0.01em",
              }}
            >
              {guide.id}
            </div>
          </div>
          <span
            className="inline-flex items-center rounded-full border px-3 py-1"
            style={{
              backgroundColor: statusTokens.bg,
              borderColor: statusTokens.border,
              color: statusTokens.text,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {guide.statusLabel}
          </span>
        </div>
      </section>

      {/* Summary */}
      <section
        className="mb-4 border"
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--fleet-border)",
          borderRadius: "var(--radius-card)",
          padding: 20,
        }}
      >
        <h2 className="mb-4" style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 600 }}>
          Resumen
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { Icon: Navigation, label: "Estado actual", value: guide.statusLabel },
            { Icon: MapPin, label: "Sucursal destino", value: guide.destinationBranch },
            { Icon: Clock, label: "ETA a sucursal", value: guide.eta },
          ].map(({ Icon, label, value }) => (
            <div key={label}>
              <div className="flex items-center gap-1.5">
                <Icon size={14} style={{ color: "var(--text-disabled)" }} />
                <span style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }}>
                  {label}
                </span>
              </div>
              <div className="mt-1" style={{ color: "var(--text-primary)", fontSize: 14, fontWeight: 500 }}>
                {value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mini-map */}
      <div className="mb-4">
        <LotGuideMap lat={guide.lat} lng={guide.lng} />
      </div>

      {/* Timeline */}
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
          Historial de la guía de lote
        </h2>

        <ol style={{ listStyle: "none", padding: 0 }}>
          {guide.history.map((entry, i) => {
            const isLast = i === guide.history.length - 1;
            const isCurrent = entry.done && !guide.history[i + 1]?.done;
            return (
              <li key={entry.label} className="relative flex gap-3" style={{ paddingBottom: isLast ? 0 : 24 }}>
                {!isLast && (
                  <span
                    className="absolute"
                    style={{ left: 5, top: 13, bottom: 0, width: 2, backgroundColor: PENDING_COLOR }}
                  />
                )}
                <span
                  className="relative z-10 mt-0.5 shrink-0 rounded-full"
                  style={{
                    width: 12,
                    height: 12,
                    backgroundColor: entry.done ? DONE_COLOR : PENDING_COLOR,
                    border: "2px solid var(--card-bg)",
                    boxShadow: isCurrent ? "0 0 0 3px var(--state-success-bg)" : "none",
                    display: "block",
                  }}
                />
                <div>
                  <div
                    style={{
                      color: entry.done ? "var(--text-primary)" : "var(--text-disabled)",
                      fontSize: 14,
                      fontWeight: isCurrent ? 600 : 400,
                    }}
                  >
                    {entry.label}
                  </div>
                  {entry.timestamp && (
                    <div style={{ color: "var(--text-secondary)", fontSize: 12, marginTop: 2 }}>
                      {entry.timestamp}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
