import { Plane, Ship, Package, Truck, type LucideIcon } from "lucide-react";

export type ModalityKey = "air" | "sea" | "courier" | "ground";

export interface ModalityConfig {
  key: ModalityKey;
  label: string;
  Icon: LucideIcon;
  /** CSS vars (icon&border / bg / text). */
  color: string;
  bg: string;
  text: string;
}

export const MODALITIES: Record<ModalityKey, ModalityConfig> = {
  air: {
    key: "air",
    label: "Aéreo",
    Icon: Plane,
    color: "var(--mode-air)",
    bg: "var(--mode-air-bg)",
    text: "var(--mode-air-text)",
  },
  sea: {
    key: "sea",
    label: "Marítimo",
    Icon: Ship,
    color: "var(--mode-sea)",
    bg: "var(--mode-sea-bg)",
    text: "var(--mode-sea-text)",
  },
  courier: {
    key: "courier",
    label: "Courier",
    Icon: Package,
    color: "var(--mode-courier)",
    bg: "var(--mode-courier-bg)",
    text: "var(--mode-courier-text)",
  },
  ground: {
    key: "ground",
    label: "Terrestre",
    Icon: Truck,
    color: "var(--mode-ground)",
    bg: "var(--mode-ground-bg)",
    text: "var(--mode-ground-text)",
  },
};

export const MODALITY_ORDER: ModalityKey[] = ["air", "sea", "courier", "ground"];

/** Semantic palette used by status badges, alerts and metrics. */
export type SemanticVariant =
  | "success"
  | "successSoft"
  | "warning"
  | "error"
  | "info"
  | "neutral";

export interface SemanticTokens {
  text: string;
  bg: string;
  border: string;
}

export const SEMANTIC: Record<SemanticVariant, SemanticTokens> = {
  success: {
    text: "var(--state-success-text)",
    bg: "var(--state-success-bg)",
    border: "var(--state-success-border)",
  },
  // "éxito claro" — same green family, used for "En reparto".
  successSoft: {
    text: "var(--brand-green-dark)",
    bg: "var(--brand-green-light)",
    border: "var(--brand-green)",
  },
  warning: {
    text: "var(--state-warning-text)",
    bg: "var(--state-warning-bg)",
    border: "var(--state-warning-border)",
  },
  error: {
    text: "var(--state-error-text)",
    bg: "var(--state-error-bg)",
    border: "var(--state-error-border)",
  },
  info: {
    text: "var(--state-info-text)",
    bg: "var(--state-info-bg)",
    border: "var(--state-info-border)",
  },
  neutral: {
    text: "var(--state-neutral-text)",
    bg: "var(--state-neutral-bg)",
    border: "var(--state-neutral-border)",
  },
};

export type StatusKey =
  | "documented"
  | "manifested"
  | "inTransit"
  | "arrived"
  | "customsReview"
  | "heldDelayed"
  | "outForDelivery"
  | "delivered"
  | "incident";

export interface StatusConfig {
  key: StatusKey;
  label: string;
  variant: SemanticVariant;
}

/** Canonical chronological progression (incident is a branch, handled separately). */
export const STATUS_FLOW: StatusKey[] = [
  "documented",
  "manifested",
  "inTransit",
  "arrived",
  "customsReview",
  "heldDelayed",
  "outForDelivery",
  "delivered",
];

export const STATUSES: Record<StatusKey, StatusConfig> = {
  documented: { key: "documented", label: "Documentado", variant: "neutral" },
  manifested: { key: "manifested", label: "Manifestado", variant: "info" },
  inTransit: { key: "inTransit", label: "En tránsito", variant: "info" },
  arrived: { key: "arrived", label: "Arribado", variant: "info" },
  customsReview: { key: "customsReview", label: "En revisión aduanera", variant: "warning" },
  heldDelayed: { key: "heldDelayed", label: "Retención/Retraso", variant: "warning" },
  outForDelivery: { key: "outForDelivery", label: "En reparto", variant: "successSoft" },
  delivered: { key: "delivered", label: "Entregado", variant: "success" },
  incident: { key: "incident", label: "Incidencia", variant: "error" },
};
