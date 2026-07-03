import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ExternalLink } from "lucide-react";
import { MapZoomControl } from "../map/map-zoom-control";

const dotIcon = L.divIcon({
  className: "",
  iconSize: [14, 14],
  iconAnchor: [7, 7],
  html: `<div style="width:14px;height:14px;border-radius:50%;background:var(--brand-blue);border:2px solid #fff;box-shadow:0 0 0 3px var(--brand-blue-light)"></div>`,
});

interface LotGuideMapProps {
  lat: number;
  lng: number;
}

export function LotGuideMap({ lat, lng }: LotGuideMapProps) {
  return (
    <section
      className="border"
      style={{
        backgroundColor: "var(--card-bg)",
        borderColor: "var(--fleet-border)",
        borderRadius: "var(--radius-card)",
        padding: 16,
      }}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 600 }}>
          Ubicación actual
        </h2>
        <button
          className="inline-flex items-center gap-1.5 rounded-md border"
          style={{
            borderColor: "var(--brand-blue)",
            color: "var(--brand-blue)",
            backgroundColor: "transparent",
            padding: "6px 10px",
            fontSize: 12,
            fontWeight: 600,
            borderRadius: "var(--radius-component)",
          }}
        >
          <ExternalLink size={13} />
          Ver en mapa completo
        </button>
      </div>

      <div
        style={{
          height: 220,
          borderRadius: "var(--radius-component)",
          overflow: "hidden",
          border: "1px solid var(--fleet-border)",
        }}
      >
        <MapContainer
          center={[lat, lng]}
          zoom={9}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={false}
          attributionControl={false}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            subdomains={["a", "b", "c", "d"]}
          />
          <Marker position={[lat, lng]} icon={dotIcon} />
          <MapZoomControl />
        </MapContainer>
      </div>
    </section>
  );
}
