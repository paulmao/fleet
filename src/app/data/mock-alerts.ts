export type AlertSeverity = "error" | "warning" | "info";

export interface FleetAlert {
  id: string;
  severity: AlertSeverity;
  type: string;
  shipment: string;
  detail: string;
  time: string;
}

export const ALERTS: FleetAlert[] = [
  {
    id: "a1",
    severity: "error",
    type: "Incidencia",
    shipment: "FLT-AIR-90231",
    detail: "Carga reportada con daño en bodega de origen",
    time: "Hace 8 min",
  },
  {
    id: "a2",
    severity: "warning",
    type: "Retención aduanal",
    shipment: "FLT-SEA-44810",
    detail: "Falta documento DGA para liberar el contenedor",
    time: "Hace 22 min",
  },
  {
    id: "a3",
    severity: "warning",
    type: "Retraso",
    shipment: "FLT-COU-77120",
    detail: "Demora en revisión aduanera, nueva ETA 4:30 PM",
    time: "Hace 41 min",
  },
  {
    id: "a4",
    severity: "info",
    type: "Cambio de estado",
    shipment: "FLT-AIR-90244",
    detail: "Arribó a SDQ, listo para despacho",
    time: "Hace 1 h",
  },
  {
    id: "a5",
    severity: "info",
    type: "Cambio de estado",
    shipment: "FLT-COU-77135",
    detail: "En reparto hacia La Vega",
    time: "Hace 1 h",
  },
];
