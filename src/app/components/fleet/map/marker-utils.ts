import L from "leaflet";
import { MODALITIES } from "../../../data/fleet-config";
import type { Shipment } from "../../../data/mock-shipments";

/** Resolve a CSS var name to its computed hex so Leaflet (rendered outside React) can use it. */
export function resolveColor(cssVar: string): string {
  if (typeof window === "undefined") return "#185fa5";
  const name = cssVar.replace(/var\((.*)\)/, "$1").trim();
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || "#185fa5";
}

/** Marker color: modality color normally, severity color (amber/red) when the
 *  shipment needs attention — retención/retraso is amber, incidencia is red. */
export function getMarkerColor(shipment: Shipment): string {
  if (!shipment.attention) return resolveColor(MODALITIES[shipment.modality].color);
  const severityVar = shipment.status === "heldDelayed" ? "var(--state-warning-border)" : "var(--state-error-border)";
  return resolveColor(severityVar);
}

/** Two-tier dot icon: larger + halo ring for shipments needing attention,
 *  compact for normal ones. Subtle drop-shadow for depth, no heavy blur. */
export function dotIcon(color: string, attention: boolean): L.DivIcon {
  const size = attention ? 20 : 11;
  const ring = attention
    ? `box-shadow:0 0 0 4px ${color}30; border:2.5px solid #fff;`
    : `border:1.5px solid #fff;`;
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};${ring}filter:drop-shadow(0 1px 2px rgba(31,36,33,0.25));"></div>`,
  });
}
