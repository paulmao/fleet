import { SHIPMENTS, getVehicle } from "./mock-shipments";
import { getShipmentDetail } from "./shipment-details";
import type { ModalityKey, StatusKey } from "./fleet-config";
import { daysAgoFromTimestamp } from "./date-utils";

interface BaseResult {
  shipmentId: string;
  modality: ModalityKey;
  status: StatusKey;
  /** Days since the item's last known status change — powers the date filter. */
  daysAgo: number;
  /** Vehicle value (flight/carrier) — used for the Vuelo/Naviera filter on both
   *  kinds; guides also display it. Null for modalities without an API vehicle. */
  vehicleValue: string | null;
  /** Lowercased haystack used for free-text matching. */
  searchText: string;
}

export interface GuideResult extends BaseResult {
  kind: "guide";
  tracking: string;
  /** "origin → destination". */
  route: string;
  /** "Vuelo" (air/courier) or "Naviera" (sea); null when no vehicle. */
  vehicleLabel: string | null;
  eta: string;
}

export interface PackageResult extends BaseResult {
  kind: "package";
  packageCode: string;
  clientName: string;
}

export type SearchResultItem = GuideResult | PackageResult;

/** Flat, searchable index of every guía and package. Ground/terrestre is
 *  excluded — P-04 only searches across aéreo/marítimo/courier. */
function buildSearchIndex(): SearchResultItem[] {
  const items: SearchResultItem[] = [];

  for (const shipment of SHIPMENTS) {
    if (shipment.modality === "ground") continue;

    const detail = getShipmentDetail(shipment);
    const lastEntry = detail.history[detail.history.length - 1];
    const daysAgo = daysAgoFromTimestamp(lastEntry?.timestamp);
    const vehicle = getVehicle(shipment);
    const vehicleValue = vehicle?.value ?? null;
    const vehicleText = vehicleValue ? ` ${vehicleValue}` : "";

    items.push({
      kind: "guide",
      shipmentId: shipment.id,
      modality: shipment.modality,
      status: shipment.status,
      daysAgo,
      vehicleValue,
      tracking: shipment.tracking,
      route: `${shipment.origin} → ${shipment.destination}`,
      vehicleLabel: vehicle?.label ?? null,
      eta: shipment.eta && shipment.eta.trim() ? shipment.eta : "Por confirmar",
      searchText: `${shipment.tracking}${vehicleText}`.toLowerCase(),
    });

    for (const pkg of detail.packages) {
      items.push({
        kind: "package",
        shipmentId: shipment.id,
        modality: shipment.modality,
        status: shipment.status,
        daysAgo,
        vehicleValue,
        packageCode: pkg.packageCode,
        clientName: pkg.clientName,
        // Client name/code AND the parent vehicle so a flight/carrier search
        // surfaces the guide's packages too.
        searchText: `${pkg.packageCode} ${pkg.clientCode} ${pkg.clientName}${vehicleText}`.toLowerCase(),
      });
    }
  }

  return items;
}

export const SEARCH_INDEX: SearchResultItem[] = buildSearchIndex();

/** Distinct flight/carrier values, for the Vuelo/Naviera filter dropdown. */
export const VEHICLE_VALUES: string[] = Array.from(
  new Set(SEARCH_INDEX.map((i) => i.vehicleValue).filter((v): v is string => !!v)),
).sort();

/** A handful of items recently looked up by the operator, most recent first. */
const RECENT_LOOKUPS: (
  | { kind: "guide"; shipmentId: string; tracking: string }
  | { kind: "package"; shipmentId: string; packageCode: string }
)[] = [
  { kind: "guide", shipmentId: "s1", tracking: "FLT-AIR-90231" },
  { kind: "package", shipmentId: "s1", packageCode: "FL-1288-01" },
  { kind: "guide", shipmentId: "s3", tracking: "FLT-COU-77120" },
  { kind: "package", shipmentId: "s2", packageCode: "FL-1342-01" },
  { kind: "guide", shipmentId: "s6", tracking: "FLT-SEA-44822" },
];

export const RECENT_SEARCHES: SearchResultItem[] = RECENT_LOOKUPS
  .map((lookup) =>
    SEARCH_INDEX.find((item) => {
      if (item.kind !== lookup.kind || item.shipmentId !== lookup.shipmentId) return false;
      return item.kind === "guide"
        ? item.tracking === (lookup as { tracking: string }).tracking
        : (item as PackageResult).packageCode === (lookup as { packageCode: string }).packageCode;
    }),
  )
  .filter((item): item is SearchResultItem => !!item);
