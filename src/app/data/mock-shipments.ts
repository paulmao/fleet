import type { ModalityKey, StatusKey } from "./fleet-config";

export interface Shipment {
  id: string;
  tracking: string;
  modality: ModalityKey;
  status: StatusKey;
  origin: string;
  destination: string;
  /** ETA text, or alert reason when the shipment requires attention. */
  eta: string;
  /** Highlighted shipments that require attention (delay/hold/incident). */
  attention: boolean;
  /** Reason shown instead of ETA when attention is true. */
  attentionReason?: string;
  /** Map coordinates (current position). */
  lat: number;
  lng: number;
  /** Optional route to render on the map for highlighted shipments. */
  route?: [number, number][];
  /** Flight number for air/courier shipments (from airline API integration). */
  flight?: string;
  /** Carrier + vessel for sea shipments (from carrier API integration). */
  carrier?: string;
}

/** Visible transport field for a shipment: flight (air/courier) or carrier
 *  (sea). Never both. Returns null for modalities without an API vehicle. */
export function getVehicle(shipment: Shipment): { label: string; value: string } | null {
  if (shipment.modality === "air" || shipment.modality === "courier") {
    return shipment.flight ? { label: "Vuelo", value: shipment.flight } : null;
  }
  if (shipment.modality === "sea") {
    return shipment.carrier ? { label: "Naviera", value: shipment.carrier } : null;
  }
  return null;
}

export const SHIPMENTS: Shipment[] = [
  {
    id: "s1",
    tracking: "FLT-AIR-90231",
    modality: "air",
    flight: "AA 1442",
    status: "incident",
    origin: "Miami (MIA)",
    destination: "Santo Domingo (SDQ)",
    eta: "",
    attention: true,
    attentionReason: "Incidencia: carga dañada en bodega",
    lat: 19.05,
    lng: -69.9,
    route: [
      [25.7959, -80.287],
      [19.0494, -70.0],
      [18.4297, -69.6689],
    ],
  },
  {
    id: "s2",
    tracking: "FLT-SEA-44810",
    modality: "sea",
    carrier: "Maersk — Nele Maersk",
    status: "heldDelayed",
    origin: "Cartagena (CO)",
    destination: "Caucedo (DR)",
    eta: "",
    attention: true,
    attentionReason: "Retención aduanal — falta documento DGA",
    lat: 17.8,
    lng: -69.6,
    route: [
      [10.391, -75.4794],
      [16.5, -71.5],
      [18.4287, -69.6334],
    ],
  },
  {
    id: "s3",
    tracking: "FLT-COU-77120",
    modality: "courier",
    flight: "DO 264",
    status: "customsReview",
    origin: "Miami (MIA)",
    destination: "Santiago (STI)",
    eta: "Hoy, 4:30 PM",
    attention: false,
    lat: 19.45,
    lng: -70.69,
    route: [
      [25.7959, -80.287],
      [19.45, -70.69],
      [19.4061, -70.6047],
    ],
  },
  {
    id: "s4",
    tracking: "FLT-GRD-10455",
    modality: "ground",
    status: "inTransit",
    origin: "Santo Domingo",
    destination: "Puerto Plata",
    eta: "Hoy, 6:15 PM",
    attention: false,
    lat: 19.6,
    lng: -70.5,
  },
  {
    id: "s5",
    tracking: "FLT-AIR-90244",
    modality: "air",
    flight: "B6 1512",
    status: "arrived",
    origin: "New York (JFK)",
    destination: "Santo Domingo (SDQ)",
    eta: "Arribado 1:20 PM",
    attention: false,
    lat: 18.43,
    lng: -69.67,
    route: [
      [40.6413, -73.7781],
      [18.43, -69.67],
      [18.4297, -69.6689],
    ],
  },
  {
    id: "s6",
    tracking: "FLT-SEA-44822",
    modality: "sea",
    carrier: "CMA CGM — Bogota Express",
    status: "inTransit",
    origin: "Houston (US)",
    destination: "Río Haina (DR)",
    eta: "Mañana, 9:00 AM",
    attention: false,
    lat: 18.1,
    lng: -70.2,
    route: [
      [29.7355, -95.2861],
      [18.1, -70.2],
      [18.4167, -70.0333],
    ],
  },
  {
    id: "s7",
    tracking: "FLT-COU-77135",
    modality: "courier",
    flight: "DO 271",
    status: "outForDelivery",
    origin: "Santiago (STI)",
    destination: "La Vega",
    eta: "Hoy, 2:45 PM",
    attention: false,
    lat: 19.22,
    lng: -70.53,
    route: [
      [19.4061, -70.6047],
      [19.22, -70.53],
      [19.2222, -70.5292],
    ],
  },
  {
    id: "s8",
    tracking: "FLT-GRD-10470",
    modality: "ground",
    status: "delivered",
    origin: "Santo Domingo",
    destination: "San Pedro de Macorís",
    eta: "Entregado 11:05 AM",
    attention: false,
    lat: 18.46,
    lng: -69.3,
  },
  {
    id: "s9",
    tracking: "FLT-AIR-90260",
    modality: "air",
    flight: "CM 438",
    status: "manifested",
    origin: "Panamá (PTY)",
    destination: "Santo Domingo (SDQ)",
    eta: "Mañana, 7:30 AM",
    attention: false,
    lat: 18.0,
    lng: -70.4,
    route: [
      [9.0714, -79.3835],
      [18.0, -70.4],
      [18.4297, -69.6689],
    ],
  },
  {
    id: "s10",
    tracking: "FLT-COU-77140",
    modality: "courier",
    flight: "AA 2094",
    status: "documented",
    origin: "Miami (MIA)",
    destination: "Punta Cana (PUJ)",
    eta: "Pendiente manifiesto",
    attention: false,
    lat: 18.58,
    lng: -68.4,
    route: [
      [25.7959, -80.287],
      [18.58, -68.4],
      [18.5601, -68.3725],
    ],
  },
  {
    id: "s11",
    tracking: "FLT-SEA-44830",
    modality: "sea",
    carrier: "MSC — MSC Ambra",
    status: "arrived",
    origin: "Valencia (ES)",
    destination: "Caucedo (DR)",
    eta: "Arribado 8:40 AM",
    attention: false,
    lat: 18.42,
    lng: -69.63,
    route: [
      [39.4699, -0.3763],
      [18.42, -69.63],
      [18.4287, -69.6334],
    ],
  },
  {
    id: "s12",
    tracking: "FLT-GRD-10488",
    modality: "ground",
    status: "inTransit",
    origin: "Santiago",
    destination: "Montecristi",
    eta: "Hoy, 5:50 PM",
    attention: false,
    lat: 19.7,
    lng: -71.3,
  },
  {
    id: "s13",
    tracking: "FLT-COU-77108",
    modality: "courier",
    flight: "DO 305",
    status: "delivered",
    origin: "Miami (MIA)",
    destination: "Santiago (STI)",
    eta: "Entregado 3:15 PM",
    attention: false,
    lat: 19.4061,
    lng: -70.6047,
    route: [
      [25.7959, -80.287],
      [19.4061, -70.6047],
      [19.4061, -70.6047],
    ],
  },
];
