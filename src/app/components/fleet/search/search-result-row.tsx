import { Plane, Ship } from "lucide-react";
import { ModalityTag } from "../modality-tag";
import { StatusBadge } from "../status-badge";
import type { GuideResult, PackageResult, SearchResultItem } from "../../../data/search-index";

const rowClass =
  "flex w-full items-center gap-3 rounded-lg text-left transition-colors hover:bg-[var(--brand-blue-light)]";
const rowStyle = { padding: "10px 12px" };

/** Guía row: modality tag, tracking, route · vuelo/naviera · ETA, status badge. */
export function GuideRow({ item, onSelect }: { item: GuideResult; onSelect: (i: SearchResultItem) => void }) {
  const VehicleIcon = item.modality === "sea" ? Ship : Plane;
  return (
    <li>
      <button onClick={() => onSelect(item)} className={rowClass} style={rowStyle}>
        <span className="shrink-0">
          <ModalityTag modality={item.modality} size="sm" />
        </span>

        <span className="min-w-0 flex-1">
          <div style={{ color: "var(--text-primary)", fontSize: 13, fontWeight: 600 }}>
            {item.tracking}
          </div>
          <div
            className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5"
            style={{ color: "var(--text-secondary)", fontSize: 12 }}
          >
            <span>{item.route}</span>
            {item.vehicleValue && (
              <>
                <span style={{ color: "var(--text-disabled)" }}>·</span>
                <span className="inline-flex items-center gap-1">
                  <VehicleIcon size={12} style={{ color: "var(--text-disabled)" }} />
                  {item.vehicleValue}
                </span>
              </>
            )}
            <span style={{ color: "var(--text-disabled)" }}>·</span>
            <span>{item.eta}</span>
          </div>
        </span>

        <span className="shrink-0">
          <StatusBadge status={item.status} />
        </span>
      </button>
    </li>
  );
}

/** Paquete row: modality tag, package code, client name, status badge. */
export function PackageRow({ item, onSelect }: { item: PackageResult; onSelect: (i: SearchResultItem) => void }) {
  return (
    <li>
      <button onClick={() => onSelect(item)} className={rowClass} style={rowStyle}>
        <span className="shrink-0">
          <ModalityTag modality={item.modality} size="sm" />
        </span>

        <span className="min-w-0 flex-1">
          <div style={{ color: "var(--text-primary)", fontSize: 13, fontWeight: 600 }}>
            {item.packageCode}
          </div>
          <div className="mt-0.5 truncate" style={{ color: "var(--text-secondary)", fontSize: 12 }}>
            {item.clientName}
          </div>
        </span>

        <span className="shrink-0">
          <StatusBadge status={item.status} />
        </span>
      </button>
    </li>
  );
}

/** Dispatches to the right row by kind — used by recents and grouped results. */
export function SearchResultRow({ item, onSelect }: { item: SearchResultItem; onSelect: (i: SearchResultItem) => void }) {
  return item.kind === "guide" ? (
    <GuideRow item={item} onSelect={onSelect} />
  ) : (
    <PackageRow item={item} onSelect={onSelect} />
  );
}
