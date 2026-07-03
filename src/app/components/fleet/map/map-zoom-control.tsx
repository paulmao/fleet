import { Minus, Plus } from "lucide-react";
import { useMap } from "react-leaflet";

interface MapZoomControlProps {
  /** Defaults to top-left, matching Leaflet's usual placement. */
  corner?: "top-left" | "bottom-left";
}

/** Fleet-styled replacement for Leaflet's default zoom control (which ships
 *  as harsh, square, browser-default buttons that clash with the rest of the
 *  design system). Must be rendered as a child of <MapContainer>. */
export function MapZoomControl({ corner = "top-left" }: MapZoomControlProps) {
  const map = useMap();
  const cornerStyle = corner === "top-left" ? { top: 12, left: 12 } : { bottom: 12, left: 12 };

  return (
    <div
      className="absolute flex flex-col overflow-hidden border"
      style={{
        ...cornerStyle,
        zIndex: 500,
        borderColor: "var(--fleet-border)",
        borderRadius: "var(--radius-component)",
        backgroundColor: "var(--card-bg)",
        boxShadow: "0 1px 3px rgba(31,36,33,0.12)",
      }}
    >
      <button
        onClick={() => map.zoomIn()}
        aria-label="Acercar"
        className="grid place-items-center transition-colors hover:bg-[var(--app-bg)]"
        style={{ width: 30, height: 30, color: "var(--text-secondary)", borderBottom: "1px solid var(--fleet-border)" }}
      >
        <Plus size={15} />
      </button>
      <button
        onClick={() => map.zoomOut()}
        aria-label="Alejar"
        className="grid place-items-center transition-colors hover:bg-[var(--app-bg)]"
        style={{ width: 30, height: 30, color: "var(--text-secondary)" }}
      >
        <Minus size={15} />
      </button>
    </div>
  );
}
