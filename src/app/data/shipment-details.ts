import { STATUS_FLOW, type StatusKey } from "./fleet-config";
import type { Shipment } from "./mock-shipments";

export interface StatusHistoryEntry {
  status: StatusKey;
  timestamp: string;
}

export type DocumentKind = "transport" | "invoice" | "value";

export interface DocumentItem {
  kind: DocumentKind;
  name: string;
  uploadedAt: string;
  uploadedBy: string;
}

export type IncidentSeverity = "Baja" | "Media" | "Alta";

export interface Incident {
  id: string;
  type: string;
  date: string;
  status: "Abierta" | "En proceso" | "Resuelta";
  reportedBy: string;
  /** Read-only, only for "Carga dañada": where the damage was detected. */
  identifiedAt?: string;
  /** Set on incidents registered via the P-05 form. */
  severity?: IncidentSeverity;
  /** "package" when scoped to one package instead of the whole guía. */
  scope?: "guide" | "package";
  packageCode?: string;
  description?: string;
  attachmentName?: string;
}

export interface CourierInfo {
  ruaClass: "personal" | "comercial";
  category: "A" | "B" | "C" | "D";
  /** Present only when the shipment is under retention. */
  retentionCause?: string;
  physicalLocation?: string;
}

/** One physical package in the guía.
 *  packageCode is derived from the client code: FL-1235-01, FL-1235-02, etc. */
export interface Package {
  packageCode: string;
  clientName: string;
  clientCode: string;
  description: string;
  quantity: string;
  fobValue: string;
  /** Courier only: which path was taken at the DGA clearance fork. */
  courierPath?: "A" | "B";
  /** Courier only: ID of the lot guide this package was consolidated into. */
  lotGuideId?: string;
}

/** Still used internally to build the pool; not exported beyond this module. */
interface ClientShipmentDef {
  name: string;
  code: string;
  packages: Pick<Package, "description" | "quantity" | "fobValue">[];
}

export interface ShipmentDetail {
  currentLocation: string;
  cargoType: string;
  /** Flat list of all packages across all clients in this guía. */
  packages: Package[];
  history: StatusHistoryEntry[];
  documents: DocumentItem[];
  incidents: Incident[];
  courier?: CourierInfo;
}

const CARGO_BY_MODALITY: Record<Shipment["modality"], string> = {
  air: "Carga general — 3 pallets",
  sea: "Contenedor 40' FCL — mercancía seca",
  courier: "Paquetería — electrónica de consumo",
  ground: "Carga general — 1 pallet",
};

const TRANSPORT_DOC_NAME: Record<Shipment["modality"], string> = {
  air: "AWB — Guía aérea",
  sea: "B/L — Conocimiento de embarque",
  courier: "HAWB — Guía courier",
  ground: "Carta de porte",
};

// Pool of mock clients per modality. Packages are given sequential codes at build time.
const CLIENT_POOL: Record<Shipment["modality"], ClientShipmentDef[]> = {
  air: [
    {
      name: "Importadora Caribe SRL",
      code: "FL-1235",
      packages: [
        { description: "Repuestos automotrices", quantity: "2 pallets · 210 kg", fobValue: "US$ 8,450.00" },
        { description: "Filtros industriales", quantity: "1 pallet · 95 kg", fobValue: "US$ 3,120.00" },
        { description: "Correas y mangueras", quantity: "3 cajas · 60 kg", fobValue: "US$ 1,240.00" },
      ],
    },
    {
      name: "Distribuidora del Este SA",
      code: "FL-1288",
      packages: [
        { description: "Equipos de refrigeración", quantity: "4 uds · 320 kg", fobValue: "US$ 12,800.00" },
        { description: "Repuestos eléctricos", quantity: "2 cajas · 40 kg", fobValue: "US$ 980.00" },
      ],
    },
    {
      name: "Ferretería Nacional SRL",
      code: "FL-1509",
      packages: [
        { description: "Herramientas manuales", quantity: "5 cajas · 180 kg", fobValue: "US$ 4,300.00" },
      ],
    },
  ],
  sea: [
    {
      name: "Cerámicas del Sur SA",
      code: "FL-1342",
      packages: [
        { description: "Cerámica para piso", quantity: "12 pallets · 8,600 kg", fobValue: "US$ 16,900.00" },
        { description: "Adhesivo y fragua", quantity: "6 pallets · 3,800 kg", fobValue: "US$ 5,000.00" },
      ],
    },
    {
      name: "Comercial Bávaro SRL",
      code: "FL-1401",
      packages: [
        { description: "Herrajes y accesorios", quantity: "6 cajas · 480 kg", fobValue: "US$ 4,760.00" },
        { description: "Grifería sanitaria", quantity: "4 cajas · 300 kg", fobValue: "US$ 3,540.00" },
      ],
    },
    {
      name: "Construrama RD",
      code: "FL-1622",
      packages: [
        { description: "Perfiles de aluminio", quantity: "20 atados · 2,100 kg", fobValue: "US$ 9,200.00" },
      ],
    },
  ],
  courier: [
    {
      name: "TecnoGlobal Dominicana",
      code: "FL-1235",
      packages: [
        { description: "Teléfonos móviles", quantity: "12 uds", fobValue: "US$ 6,300.00" },
        { description: "Accesorios electrónicos", quantity: "40 uds", fobValue: "US$ 1,180.00" },
        { description: "Cargadores USB-C", quantity: "60 uds", fobValue: "US$ 720.00" },
      ],
    },
    {
      name: "María Fernández",
      code: "FL-1288",
      packages: [
        { description: "Ropa y calzado", quantity: "1 caja · 8 kg", fobValue: "US$ 320.00" },
      ],
    },
    {
      name: "BellaSalud Import SRL",
      code: "FL-1470",
      packages: [
        { description: "Suplementos y cosméticos", quantity: "6 cajas · 55 kg", fobValue: "US$ 2,150.00" },
        { description: "Equipos de belleza", quantity: "3 uds", fobValue: "US$ 1,690.00" },
      ],
    },
  ],
  ground: [
    {
      name: "Mercancía general",
      code: "FL-1000",
      packages: [{ description: "Mercancía general", quantity: "1 pallet · 120 kg", fobValue: "US$ 2,000.00" }],
    },
  ],
};

/** Flatten clients→packages into a single list, deriving packageCode (FL-XXXX-NN).
 *  For courier packages, assigns alternating courierPath (A/B) and a lot guide ID. */
function buildPackages(shipment: Shipment): Package[] {
  const pool = CLIENT_POOL[shipment.modality];
  const n = parseInt(shipment.id.replace(/\D/g, ""), 10) || 0;
  const clientCount = pool.length >= 3 ? (n % 2 === 0 ? 3 : 2) : pool.length;
  const clients = pool.slice(0, clientCount);

  const result: Package[] = [];
  let pkgIndex = 0;
  for (const client of clients) {
    client.packages.forEach((pkg, i) => {
      const isCourier = shipment.modality === "courier";
      result.push({
        packageCode: `${client.code}-${String(i + 1).padStart(2, "0")}`,
        clientName: client.name,
        clientCode: client.code,
        // Alternate paths A/B so the drawer shows both examples.
        courierPath: isCourier ? (pkgIndex % 2 === 0 ? "A" : "B") : undefined,
        lotGuideId: isCourier ? `LOTE-2026-0${438 + pkgIndex}` : undefined,
        ...pkg,
      });
      pkgIndex++;
    });
  }
  return result;
}

/** Deterministic timeline: the canonical flow up to the shipment's current status. */
function buildHistory(shipment: Shipment): StatusHistoryEntry[] {
  const times = [
    "28 jun · 08:15",
    "28 jun · 14:40",
    "29 jun · 06:20",
    "01 jul · 09:05",
    "01 jul · 13:30",
    "02 jul · 08:10",
    "02 jul · 11:45",
    "02 jul · 15:20",
  ];

  if (shipment.status === "incident") {
    // Incident branches off after in-transit.
    return [
      { status: "documented", timestamp: times[0] },
      { status: "manifested", timestamp: times[1] },
      { status: "inTransit", timestamp: times[2] },
      { status: "incident", timestamp: times[3] },
    ];
  }

  const idx = STATUS_FLOW.indexOf(shipment.status);
  const upto = idx >= 0 ? STATUS_FLOW.slice(0, idx + 1) : [shipment.status];
  return upto.map((status, i) => ({ status, timestamp: times[i] ?? times[times.length - 1] }));
}

function buildDocuments(shipment: Shipment): DocumentItem[] {
  return [
    {
      kind: "transport",
      name: TRANSPORT_DOC_NAME[shipment.modality],
      uploadedAt: "28 jun · 08:20",
      uploadedBy: "M. Rosario",
    },
    { kind: "invoice", name: "Factura comercial", uploadedAt: "28 jun · 08:22", uploadedBy: "M. Rosario" },
    { kind: "value", name: "Documento de valor", uploadedAt: "29 jun · 10:05", uploadedBy: "J. Peña" },
  ];
}

function buildIncidents(shipment: Shipment): Incident[] {
  if (shipment.status === "incident") {
    return [
      {
        id: "inc1",
        type: "Carga dañada",
        date: "01 jul · 09:05",
        status: "Abierta",
        reportedBy: "L. Fernández",
        identifiedAt: "Bodega de origen — Miami (MIA)",
      },
      {
        id: "inc2",
        type: "Discrepancia de manifiesto",
        date: "29 jun · 10:12",
        status: "En proceso",
        reportedBy: "M. Rosario",
      },
    ];
  }
  if (shipment.attention) {
    return [
      {
        id: "inc1",
        type: "Retraso en despacho",
        date: "02 jul · 08:10",
        status: "En proceso",
        reportedBy: "J. Peña",
      },
    ];
  }
  return [];
}

function buildCourierInfo(shipment: Shipment): CourierInfo | undefined {
  if (shipment.modality !== "courier") return undefined;

  const underRetention =
    shipment.status === "customsReview" || shipment.status === "heldDelayed" || shipment.attention;

  return {
    ruaClass: "comercial",
    category: "C",
    retentionCause: underRetention ? "Documento de valor pendiente" : undefined,
    physicalLocation: underRetention ? "Almacén courier AILA — Terminal de carga" : undefined,
  };
}

const LOCATION_BY_STATUS: Partial<Record<StatusKey, string>> = {
  documented: "Origen — pendiente de manifiesto",
  manifested: "Terminal de origen",
  inTransit: "En ruta",
  arrived: "AILA — Santo Domingo",
  customsReview: "Aduana AILA — zona de inspección",
  heldDelayed: "Almacén fiscal — retención",
  outForDelivery: "En reparto",
  delivered: "Entregado en destino",
  incident: "Retenido — bodega de origen",
};

// In-memory registry for incidents logged via the P-05 form (no backend yet).
// Keyed by shipment id; newest first so they surface above the seeded ones.
const manualIncidents = new Map<string, Incident[]>();
let nextManualIncidentId = 1;

export function addIncident(shipmentId: string, incident: Omit<Incident, "id">): void {
  const entry: Incident = { id: `inc-manual-${nextManualIncidentId++}`, ...incident };
  const existing = manualIncidents.get(shipmentId) ?? [];
  manualIncidents.set(shipmentId, [entry, ...existing]);
}

/** Only incidents logged via the P-05 form (id starts with "inc-manual-") can
 *  be removed — the seeded ones are fixed demo history, not the user's own
 *  entries, so there's nothing for the operator to undo there. */
export function removeIncident(shipmentId: string, incidentId: string): void {
  const existing = manualIncidents.get(shipmentId);
  if (!existing) return;
  manualIncidents.set(shipmentId, existing.filter((i) => i.id !== incidentId));
}

export function getShipmentDetail(shipment: Shipment): ShipmentDetail {
  return {
    currentLocation: LOCATION_BY_STATUS[shipment.status] ?? "En ruta",
    cargoType: CARGO_BY_MODALITY[shipment.modality],
    packages: buildPackages(shipment),
    history: buildHistory(shipment),
    documents: buildDocuments(shipment),
    incidents: [...(manualIncidents.get(shipment.id) ?? []), ...buildIncidents(shipment)],
    courier: buildCourierInfo(shipment),
  };
}
