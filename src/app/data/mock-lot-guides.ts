export type LotGuideStatus = "consolidated" | "inTransitToBranch" | "availableAtBranch";

export interface LotGuideHistoryEntry {
  label: string;
  timestamp: string;
  done: boolean;
}

export interface LotGuide {
  id: string;
  status: LotGuideStatus;
  statusLabel: string;
  destinationBranch: string;
  eta: string;
  lat: number;
  lng: number;
  history: LotGuideHistoryEntry[];
}

const LOT_GUIDE_POOL: Omit<LotGuide, "id">[] = [
  {
    status: "inTransitToBranch",
    statusLabel: "En tránsito a sucursal",
    destinationBranch: "Sucursal Santiago — AMSS",
    eta: "Hoy, 5:30 PM",
    lat: 19.45,
    lng: -70.69,
    history: [
      { label: "Consolidado", timestamp: "02 jul · 08:45", done: true },
      { label: "En tránsito a sucursal", timestamp: "02 jul · 10:15", done: true },
      { label: "Disponible en sucursal", timestamp: "", done: false },
    ],
  },
  {
    status: "availableAtBranch",
    statusLabel: "Disponible en sucursal",
    destinationBranch: "Sucursal Santo Domingo Norte",
    eta: "Disponible desde 01 jul · 14:00",
    lat: 18.55,
    lng: -69.92,
    history: [
      { label: "Consolidado", timestamp: "30 jun · 09:20", done: true },
      { label: "En tránsito a sucursal", timestamp: "01 jul · 06:30", done: true },
      { label: "Disponible en sucursal", timestamp: "01 jul · 14:00", done: true },
    ],
  },
  {
    status: "consolidated",
    statusLabel: "Consolidado",
    destinationBranch: "Sucursal Punta Cana — PUJ",
    eta: "Estimado mañana, 10:00 AM",
    lat: 18.58,
    lng: -68.4,
    history: [
      { label: "Consolidado", timestamp: "02 jul · 16:10", done: true },
      { label: "En tránsito a sucursal", timestamp: "", done: false },
      { label: "Disponible en sucursal", timestamp: "", done: false },
    ],
  },
];

/** Distinct destination branches — "sucursal" only exists within courier. */
export const LOT_GUIDE_BRANCHES: string[] = LOT_GUIDE_POOL.map((g) => g.destinationBranch);

const STATUS_VARIANT: Record<LotGuideStatus, { text: string; bg: string; border: string }> = {
  consolidated: {
    text: "var(--state-info-text)",
    bg: "var(--state-info-bg)",
    border: "var(--state-info-border)",
  },
  inTransitToBranch: {
    text: "var(--state-info-text)",
    bg: "var(--state-info-bg)",
    border: "var(--state-info-border)",
  },
  availableAtBranch: {
    text: "var(--state-success-text)",
    bg: "var(--state-success-bg)",
    border: "var(--state-success-border)",
  },
};

export function getLotGuideStatusTokens(status: LotGuideStatus) {
  return STATUS_VARIANT[status];
}

export function getLotGuide(id: string): LotGuide {
  // Deterministic pick from pool based on the trailing number in the ID.
  const n = parseInt(id.replace(/\D/g, ""), 10) || 0;
  const def = LOT_GUIDE_POOL[n % LOT_GUIDE_POOL.length];
  return { id, ...def };
}
