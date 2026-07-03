import { Fragment } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { Shipment } from "../../../data/mock-shipments";
import { getMarkerColor, dotIcon } from "./marker-utils";
import { MapZoomControl } from "./map-zoom-control";

interface ShipmentMapCoreProps {
  shipments: Shipment[];
  center: [number, number];
  zoom: number;
  height?: number;
}

/** Bare Leaflet map with light tiles + modality/severity markers. Shared by
 *  the dashboard live map and the shipment-detail mini-map. */
export function ShipmentMapCore({ shipments, center, zoom, height = 280 }: ShipmentMapCoreProps) {
  return (
    <div
      style={{
        height,
        borderRadius: "var(--radius-component)",
        overflow: "hidden",
        border: "1px solid var(--fleet-border)",
        isolation: "isolate",
      }}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={false}
        attributionControl={false}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          subdomains={["a", "b", "c", "d"]}
        />

        {shipments.map((s) => {
          const color = getMarkerColor(s);
          return (
            <Fragment key={s.id}>
              {s.attention && s.route && (
                <Polyline
                  positions={s.route}
                  pathOptions={{ color, weight: 2, dashArray: "5 5", opacity: 0.75 }}
                />
              )}
              <Marker position={[s.lat, s.lng]} icon={dotIcon(color, s.attention)}>
                <Tooltip direction="top" offset={[0, -4]}>
                  <span style={{ fontWeight: 600 }}>{s.tracking}</span>
                  {s.attention && s.attentionReason ? ` — ${s.attentionReason}` : ""}
                </Tooltip>
              </Marker>
            </Fragment>
          );
        })}

        <MapZoomControl />
      </MapContainer>
    </div>
  );
}
