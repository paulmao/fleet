import type { ModalityKey } from "./fleet-config";

export type AlertSeverity = "error" | "warning" | "info";
export type AlertType = "Incidencia aduanal" | "Retraso" | "Cambio de estado" | "Retención";

export interface Alert {
  id: string;
  severity: AlertSeverity;
  type: AlertType;
  /** ID matching SHIPMENTS[n].id — used for navigation to P-02. */
  shipmentId: string;
  tracking: string;
  modality: ModalityKey;
  detail: string;
  /** Relative time label. */
  time: string;
  /** Absolute ISO timestamp (for sorting). */
  ts: number;
  attended: boolean;
}

export const ALERTS_FULL: Alert[] = [
  {
    id: "a1",
    severity: "error",
    type: "Incidencia aduanal",
    shipmentId: "s1",
    tracking: "FLT-AIR-90231",
    modality: "air",
    detail: "Carga reportada con daño en bodega de origen — Miami (MIA)",
    time: "hace 8 min",
    ts: Date.now() - 8 * 60 * 1000,
    attended: false,
  },
  {
    id: "a2",
    severity: "warning",
    type: "Retención",
    shipmentId: "s2",
    tracking: "FLT-SEA-44810",
    modality: "sea",
    detail: "Falta documento DGA para liberar el contenedor en Caucedo",
    time: "hace 22 min",
    ts: Date.now() - 22 * 60 * 1000,
    attended: false,
  },
  {
    id: "a3",
    severity: "warning",
    type: "Retraso",
    shipmentId: "s3",
    tracking: "FLT-COU-77120",
    modality: "courier",
    detail: "Demora en revisión aduanera — nueva ETA estimada 4:30 PM",
    time: "hace 41 min",
    ts: Date.now() - 41 * 60 * 1000,
    attended: false,
  },
  {
    id: "a4",
    severity: "info",
    type: "Cambio de estado",
    shipmentId: "s5",
    tracking: "FLT-AIR-90244",
    modality: "air",
    detail: "Arribó a SDQ — listo para despacho aduanal",
    time: "hace 1 h",
    ts: Date.now() - 60 * 60 * 1000,
    attended: false,
  },
  {
    id: "a5",
    severity: "info",
    type: "Cambio de estado",
    shipmentId: "s7",
    tracking: "FLT-COU-77135",
    modality: "courier",
    detail: "En reparto hacia La Vega — estimado de entrega hoy",
    time: "hace 1 h",
    ts: Date.now() - 62 * 60 * 1000,
    attended: false,
  },
  {
    id: "a6",
    severity: "warning",
    type: "Retraso",
    shipmentId: "s6",
    tracking: "FLT-SEA-44822",
    modality: "sea",
    detail: "Tormenta tropical retrasa el arribo — nueva ETA mañana 11:00 AM",
    time: "hace 2 h",
    ts: Date.now() - 2 * 60 * 60 * 1000,
    attended: false,
  },
  {
    id: "a7",
    severity: "error",
    type: "Incidencia aduanal",
    shipmentId: "s9",
    tracking: "FLT-AIR-90260",
    modality: "air",
    detail: "Discrepancia entre manifiesto y declaración de valor — pendiente corrección",
    time: "hace 3 h",
    ts: Date.now() - 3 * 60 * 60 * 1000,
    attended: true,
  },
  {
    id: "a8",
    severity: "warning",
    type: "Retención",
    shipmentId: "s10",
    tracking: "FLT-COU-77140",
    modality: "courier",
    detail: "RUA pendiente de transmisión a DGA — paquetes en espera",
    time: "hace 4 h",
    ts: Date.now() - 4 * 60 * 60 * 1000,
    attended: true,
  },
  {
    id: "a9",
    severity: "info",
    type: "Cambio de estado",
    shipmentId: "s11",
    tracking: "FLT-SEA-44830",
    modality: "sea",
    detail: "Contenedor descargado en Caucedo — en zona de inspección",
    time: "hace 5 h",
    ts: Date.now() - 5 * 60 * 60 * 1000,
    attended: true,
  },
  {
    id: "a10",
    severity: "warning",
    type: "Retraso",
    shipmentId: "s12",
    tracking: "FLT-GRD-10488",
    modality: "ground",
    detail: "Cierre de vía en ruta Santiago–Montecristi retrasa la entrega",
    time: "hace 6 h",
    ts: Date.now() - 6 * 60 * 60 * 1000,
    attended: true,
  },
  {
    id: "a11",
    severity: "info",
    type: "Cambio de estado",
    shipmentId: "s4",
    tracking: "FLT-GRD-10455",
    modality: "ground",
    detail: "Salida desde Santo Domingo — en camino hacia Puerto Plata",
    time: "hace 7 h",
    ts: Date.now() - 7 * 60 * 60 * 1000,
    attended: true,
  },
];

export const SEVERITY_TOKENS: Record<AlertSeverity, { band: string; bg: string; text: string; border: string }> = {
  error: {
    band: "var(--state-error-border)",
    bg: "var(--state-error-bg)",
    text: "var(--state-error-text)",
    border: "var(--state-error-border)",
  },
  warning: {
    band: "var(--state-warning-border)",
    bg: "var(--state-warning-bg)",
    text: "var(--state-warning-text)",
    border: "var(--state-warning-border)",
  },
  info: {
    band: "var(--state-info-border)",
    bg: "var(--state-info-bg)",
    text: "var(--state-info-text)",
    border: "var(--state-info-border)",
  },
};
