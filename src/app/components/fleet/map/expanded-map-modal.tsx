import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, Popup, useMap, useMapEvent } from "react-leaflet";
import type L from "leaflet";
import { useNavigate } from "react-router";
import { X, Plane, Ship, ArrowRight, Check } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { getVehicle, type Shipment } from "../../../data/mock-shipments";
import { MODALITIES, type ModalityKey } from "../../../data/fleet-config";
import type { SearchResultItem } from "../../../data/search-index";
import { getMarkerColor, dotIcon } from "./marker-utils";
import { MapZoomControl } from "./map-zoom-control";
import { MapSearchOverlay } from "./map-search-overlay";
import { ModalityTag } from "../modality-tag";
import { StatusBadge } from "../status-badge";

const MAP_MODALITIES: ModalityKey[] = ["air", "sea", "courier"];

function useLiveAgo() {
  const openedAt = useRef(Date.now());
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);
  const secs = Math.floor((now - openedAt.current) / 1000);
  if (secs < 60) return "hace instantes";
  return `hace ${Math.floor(secs / 60)} min`;
}

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
    // Only re-run when the focus target actually changes, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1], zoom]);
  return null;
}

function CursorCoordinates() {
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);
  useMapEvent("mousemove", (e) => setPos(e.latlng));
  useMapEvent("mouseout", () => setPos(null));
  if (!pos) return null;
  return (
    <div
      className="absolute font-mono"
      style={{
        bottom: 12,
        right: 12,
        zIndex: 500,
        backgroundColor: "rgba(255,255,255,0.9)",
        border: "1px solid var(--fleet-border)",
        borderRadius: "var(--radius-component)",
        padding: "5px 10px",
        color: "var(--text-secondary)",
        fontSize: 11.5,
      }}
    >
      {pos.lat.toFixed(4)}° N, {Math.abs(pos.lng).toFixed(4)}° O
    </div>
  );
}

function PopupCloseButton() {
  const map = useMap();
  return (
    <button
      onClick={() => map.closePopup()}
      aria-label="Cerrar"
      className="absolute grid place-items-center rounded-md"
      style={{ top: 8, right: 8, width: 22, height: 22, color: "var(--text-secondary)" }}
    >
      <X size={14} />
    </button>
  );
}

interface ExpandedMapModalProps {
  open: boolean;
  onClose: () => void;
  shipments: Shipment[];
  /** When set, opens already centered on this shipment with its card open. */
  focusShipmentId?: string;
}

export function ExpandedMapModal({ open, onClose, shipments, focusShipmentId }: ExpandedMapModalProps) {
  const navigate = useNavigate();
  const ago = useLiveAgo();
  const [activeModalities, setActiveModalities] = useState<Set<ModalityKey>>(
    () => new Set(MAP_MODALITIES),
  );
  const markerRefs = useRef<Record<string, L.Marker>>({});
  // Tracks whichever shipment's popup is open, so its route can be drawn.
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Escape closes just the open card first; a second Escape (or one with no
  // card open) closes the whole map. Two nested "layers" should take two
  // dismissals, not collapse into one.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (selectedId) {
        markerRefs.current[selectedId]?.closePopup();
      } else {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, selectedId]);

  // Auto-open the focused shipment's card once its marker has mounted.
  useEffect(() => {
    if (!open || !focusShipmentId) return;
    const id = requestAnimationFrame(() => markerRefs.current[focusShipmentId]?.openPopup());
    return () => cancelAnimationFrame(id);
  }, [open, focusShipmentId]);

  const inScope = useMemo(() => shipments.filter((s) => s.modality !== "ground"), [shipments]);
  const visible = useMemo(
    () => inScope.filter((s) => activeModalities.has(s.modality)),
    [inScope, activeModalities],
  );

  const selectedShipment = selectedId ? visible.find((s) => s.id === selectedId) : undefined;

  const focusShipment = focusShipmentId ? inScope.find((s) => s.id === focusShipmentId) : undefined;
  const center: [number, number] = focusShipment ? [focusShipment.lat, focusShipment.lng] : [18.9, -70.4];
  const zoom = focusShipment ? 10 : 7;

  function toggleModality(key: ModalityKey) {
    setActiveModalities((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function handleSearchSelect(item: SearchResultItem) {
    onClose();
    if (item.kind === "guide") navigate(`/shipment/${item.shipmentId}`);
    else navigate(`/shipment/${item.shipmentId}?package=${encodeURIComponent(item.packageCode)}`);
  }

  if (!open) return null;

  const allSelected = activeModalities.size === MAP_MODALITIES.length;

  return (
    <div
      className="fixed inset-0 z-50"
      style={{ backgroundColor: "var(--app-bg)", isolation: "isolate" }}
      role="dialog"
      aria-modal="true"
      aria-label="Mapa expandido"
    >
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ position: "absolute", inset: 0 }}
        scrollWheelZoom
        attributionControl={false}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          subdomains={["a", "b", "c", "d"]}
        />

        {/* Route of whichever shipment is currently selected. */}
        {selectedShipment?.route && (
          <Polyline
            positions={selectedShipment.route}
            pathOptions={{ color: getMarkerColor(selectedShipment), weight: 3, dashArray: "6 6", opacity: 0.85 }}
          />
        )}

        {visible.map((s) => {
          const color = getMarkerColor(s);
          const vehicle = getVehicle(s);
          const VehicleIcon = s.modality === "sea" ? Ship : Plane;
          return (
            <Marker
              key={s.id}
              position={[s.lat, s.lng]}
              icon={dotIcon(color, s.attention)}
              ref={(m) => {
                if (m) markerRefs.current[s.id] = m;
              }}
              eventHandlers={{
                popupopen: () => setSelectedId(s.id),
                popupclose: () => setSelectedId((cur) => (cur === s.id ? null : cur)),
              }}
            >
              <Tooltip direction="top" offset={[0, -6]} className="fleet-tooltip">
                <div className="flex items-center gap-2">
                  <ModalityTag modality={s.modality} size="sm" />
                  <span style={{ fontWeight: 600, fontSize: 12.5 }}>{s.tracking}</span>
                  <StatusBadge status={s.status} />
                </div>
              </Tooltip>

              <Popup className="fleet-popup" closeButton={false} autoPanPadding={[70, 70]} minWidth={260}>
                <div style={{ position: "relative", padding: "14px 16px", width: 250 }}>
                  <PopupCloseButton />

                  <div className="flex flex-wrap items-center gap-1.5 pr-5">
                    <span style={{ color: "var(--text-primary)", fontSize: 14, fontWeight: 700 }}>
                      {s.tracking}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <ModalityTag modality={s.modality} size="sm" />
                    <StatusBadge status={s.status} />
                  </div>

                  <div className="mt-3 flex items-center gap-1.5" style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                    <span>{s.origin}</span>
                    <ArrowRight size={12} style={{ color: "var(--text-disabled)" }} />
                    <span>{s.destination}</span>
                  </div>

                  <div className="mt-1.5" style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                    ETA: <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{s.eta || "Por confirmar"}</span>
                  </div>

                  {vehicle && (
                    <div className="mt-1 flex items-center gap-1.5" style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                      <VehicleIcon size={12} style={{ color: "var(--text-disabled)" }} />
                      {vehicle.label}: <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{vehicle.value}</span>
                    </div>
                  )}

                  <div className="mt-2" style={{ fontSize: 11, color: "var(--text-disabled)" }}>
                    Actualizado {ago}
                  </div>

                  <button
                    onClick={() => {
                      onClose();
                      navigate(`/shipment/${s.id}`);
                    }}
                    className="mt-3 w-full rounded-md transition-colors"
                    style={{
                      backgroundColor: "var(--brand-blue)",
                      color: "#fff",
                      padding: "8px 0",
                      fontSize: 12.5,
                      fontWeight: 600,
                      borderRadius: "var(--radius-component)",
                    }}
                  >
                    Ver detalle completo
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}

        <MapZoomControl corner="bottom-left" />
        <CursorCoordinates />
        <MapController center={center} zoom={zoom} />
      </MapContainer>

      {/* Top overlay: search + modality filters + live indicator + close */}
      <div className="absolute inset-x-0 top-0" style={{ zIndex: 900 }}>
        <div className="flex items-start justify-between gap-4 p-4">
          <div className="flex flex-col gap-2.5">
            <MapSearchOverlay onSelect={handleSearchSelect} />

            <div className="flex flex-wrap items-center gap-2">
              <span style={{ color: "rgba(31,36,33,0.55)", fontSize: 10.5, fontWeight: 600, letterSpacing: "0.02em" }}>
                COMBINABLE
              </span>
              <button
                onClick={() => setActiveModalities(new Set(MAP_MODALITIES))}
                className="inline-flex items-center rounded-full border px-2.5 py-1 transition-colors"
                style={
                  allSelected
                    ? { backgroundColor: "var(--brand-blue)", borderColor: "var(--brand-blue)", color: "#fff" }
                    : { backgroundColor: "var(--card-bg)", borderColor: "var(--fleet-border)", color: "var(--text-secondary)" }
                }
              >
                <span style={{ fontSize: 12, fontWeight: 500, lineHeight: 1 }}>Todos</span>
              </button>
              {MAP_MODALITIES.map((key) => {
                const { label, Icon, color, bg, text } = MODALITIES[key];
                const active = activeModalities.has(key);
                return (
                  <button
                    key={key}
                    onClick={() => toggleModality(key)}
                    aria-pressed={active}
                    className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors"
                    style={
                      active
                        ? { backgroundColor: bg, borderColor: color, color: text }
                        : { backgroundColor: "var(--card-bg)", borderColor: "var(--fleet-border)", color: "var(--text-secondary)" }
                    }
                  >
                    {active ? (
                      <Check size={12} style={{ color }} strokeWidth={3} />
                    ) : (
                      <Icon size={12} style={{ color: "var(--text-disabled)" }} strokeWidth={2.25} />
                    )}
                    <span style={{ fontSize: 12, fontWeight: 500, lineHeight: 1 }}>{label}</span>
                  </button>
                );
              })}

              <span
                className="ml-1 inline-flex items-center gap-1.5 rounded-full"
                style={{
                  backgroundColor: "var(--card-bg)",
                  border: "1px solid var(--fleet-border)",
                  padding: "5px 10px",
                }}
              >
                <span
                  className="animate-pulse rounded-full"
                  style={{ width: 6, height: 6, backgroundColor: "var(--brand-green)" }}
                />
                <span style={{ color: "var(--text-secondary)", fontSize: 11.5 }}>Actualizado {ago}</span>
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Cerrar mapa expandido"
            className="grid shrink-0 place-items-center rounded-md border transition-colors"
            style={{
              width: 36,
              height: 36,
              backgroundColor: "var(--card-bg)",
              borderColor: "var(--fleet-border)",
              color: "var(--text-secondary)",
              boxShadow: "0 2px 8px rgba(31,36,33,0.1)",
            }}
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
