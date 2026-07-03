import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { Search, X } from "lucide-react";
import { MODALITIES, STATUSES, STATUS_FLOW, type StatusKey } from "../../../data/fleet-config";
import {
  SEARCH_INDEX,
  RECENT_SEARCHES,
  VEHICLE_VALUES,
  type GuideResult,
  type PackageResult,
  type SearchResultItem,
} from "../../../data/search-index";
import { GuideRow, PackageRow, SearchResultRow } from "./search-result-row";

// P-04 only searches aéreo/marítimo/courier — no terrestre.
const SEARCH_MODALITIES = ["air", "sea", "courier"] as const;
type SearchModalityValue = (typeof SEARCH_MODALITIES)[number] | "all";

type DateFilterValue = "all" | "today" | "7d" | "30d";
const DATE_OPTIONS: { value: DateFilterValue; label: string }[] = [
  { value: "all", label: "Cualquier fecha" },
  { value: "today", label: "Hoy" },
  { value: "7d", label: "Últimos 7 días" },
  { value: "30d", label: "Últimos 30 días" },
];

const STATUS_ORDER: StatusKey[] = [...STATUS_FLOW, "incident"];

const selectClass = "rounded-full border outline-none";
function selectStyle(active: boolean): CSSProperties {
  return {
    backgroundColor: "var(--app-bg)",
    borderColor: "var(--fleet-border)",
    color: active ? "var(--text-primary)" : "var(--text-secondary)",
    fontSize: 12,
    fontWeight: 500,
    padding: "5px 10px",
    maxWidth: 180,
  };
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [modalityFilter, setModalityFilter] = useState<SearchModalityValue>("all");
  const [statusFilter, setStatusFilter] = useState<StatusKey | "all">("all");
  const [dateFilter, setDateFilter] = useState<DateFilterValue>("all");
  const [vehicleFilter, setVehicleFilter] = useState<string>("all");

  // Reset + focus each time the modal opens.
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setModalityFilter("all");
    setStatusFilter("all");
    setDateFilter("all");
    setVehicleFilter("all");
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const hasActiveFilters =
    query.trim() !== "" ||
    modalityFilter !== "all" ||
    statusFilter !== "all" ||
    dateFilter !== "all" ||
    vehicleFilter !== "all";

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEARCH_INDEX.filter((item) => {
      if (q && !item.searchText.includes(q)) return false;
      if (modalityFilter !== "all" && item.modality !== modalityFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (vehicleFilter !== "all" && item.vehicleValue !== vehicleFilter) return false;
      if (dateFilter === "today" && item.daysAgo > 0) return false;
      if (dateFilter === "7d" && item.daysAgo > 7) return false;
      if (dateFilter === "30d" && item.daysAgo > 30) return false;
      return true;
    });
  }, [query, modalityFilter, statusFilter, dateFilter, vehicleFilter]);

  const guides = useMemo(
    () => results.filter((i): i is GuideResult => i.kind === "guide"),
    [results],
  );
  const packages = useMemo(
    () => results.filter((i): i is PackageResult => i.kind === "package"),
    [results],
  );

  function handleSelect(item: SearchResultItem) {
    onClose();
    if (item.kind === "guide") {
      navigate(`/shipment/${item.shipmentId}`);
    } else {
      navigate(`/shipment/${item.shipmentId}?package=${encodeURIComponent(item.packageCode)}`);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center overflow-y-auto p-4"
      style={{ backgroundColor: "rgba(31,36,33,0.45)", paddingTop: "min(12vh, 96px)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Búsqueda global"
    >
      <div
        className="flex w-full max-w-xl flex-col"
        style={{
          backgroundColor: "var(--card-bg)",
          borderRadius: 16,
          border: "1px solid var(--fleet-border)",
          maxHeight: "76vh",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search field */}
        <div
          className="flex items-center gap-2.5 px-5"
          style={{ height: 56, borderBottom: "1px solid var(--fleet-border)", flexShrink: 0 }}
        >
          <Search size={17} style={{ color: "var(--text-disabled)", flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por guía, paquete, cliente o vuelo"
            className="min-w-0 flex-1 bg-transparent outline-none"
            style={{ color: "var(--text-primary)", fontSize: 15 }}
          />
          <button
            onClick={onClose}
            aria-label="Cerrar búsqueda"
            className="grid shrink-0 place-items-center rounded-md"
            style={{ color: "var(--text-secondary)", width: 28, height: 28 }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Filters */}
        <div
          className="flex flex-wrap items-center gap-2 px-5 py-3"
          style={{ borderBottom: "1px solid var(--fleet-border)", flexShrink: 0 }}
        >
          <button
            onClick={() => setModalityFilter("all")}
            className="inline-flex items-center rounded-full border px-2.5 py-1 transition-colors"
            style={
              modalityFilter === "all"
                ? { backgroundColor: "var(--brand-blue)", borderColor: "var(--brand-blue)", color: "#fff" }
                : { backgroundColor: "var(--app-bg)", borderColor: "var(--fleet-border)", color: "var(--text-secondary)" }
            }
          >
            <span style={{ fontSize: 12, fontWeight: 500, lineHeight: 1 }}>Todos</span>
          </button>
          {SEARCH_MODALITIES.map((key) => {
            const { label, Icon, color, bg, text } = MODALITIES[key];
            const active = modalityFilter === key;
            return (
              <button
                key={key}
                onClick={() => setModalityFilter(key)}
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors"
                style={
                  active
                    ? { backgroundColor: bg, borderColor: color, color: text }
                    : { backgroundColor: "var(--app-bg)", borderColor: "var(--fleet-border)", color: "var(--text-secondary)" }
                }
              >
                <Icon size={12} style={{ color: active ? color : "var(--text-disabled)" }} strokeWidth={2.25} />
                <span style={{ fontSize: 12, fontWeight: 500, lineHeight: 1 }}>{label}</span>
              </button>
            );
          })}

          <span style={{ width: 1, height: 18, backgroundColor: "var(--fleet-border)" }} />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusKey | "all")}
            className={selectClass}
            style={selectStyle(statusFilter !== "all")}
          >
            <option value="all">Cualquier estado</option>
            {STATUS_ORDER.map((key) => (
              <option key={key} value={key}>
                {STATUSES[key].label}
              </option>
            ))}
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateFilterValue)}
            className={selectClass}
            style={selectStyle(dateFilter !== "all")}
          >
            {DATE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            className={`truncate ${selectClass}`}
            style={selectStyle(vehicleFilter !== "all")}
          >
            <option value="all">Vuelo / Naviera</option>
            {VEHICLE_VALUES.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* Results */}
        <div className="overflow-y-auto px-2 py-2">
          {!hasActiveFilters ? (
            <Section label="Búsquedas recientes">
              {RECENT_SEARCHES.map((item) => (
                <SearchResultRow key={rowKey(item)} item={item} onSelect={handleSelect} />
              ))}
            </Section>
          ) : guides.length === 0 && packages.length === 0 ? (
            <div className="px-3 py-10 text-center">
              <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                No se encontraron resultados{query.trim() ? ` para "${query.trim()}"` : ""}.
              </span>
            </div>
          ) : (
            <>
              {guides.length > 0 && (
                <Section label={`Guías (${guides.length})`}>
                  {guides.map((item) => (
                    <GuideRow key={rowKey(item)} item={item} onSelect={handleSelect} />
                  ))}
                </Section>
              )}
              {packages.length > 0 && (
                <Section label={`Paquetes (${packages.length})`}>
                  {packages.map((item) => (
                    <PackageRow key={rowKey(item)} item={item} onSelect={handleSelect} />
                  ))}
                </Section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function rowKey(item: SearchResultItem): string {
  return item.kind === "guide"
    ? `guide-${item.shipmentId}`
    : `package-${item.shipmentId}-${item.packageCode}`;
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="pb-1">
      <div className="px-3 pb-1 pt-2">
        <span style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 600 }}>{label}</span>
      </div>
      <ul className="flex flex-col">{children}</ul>
    </div>
  );
}
