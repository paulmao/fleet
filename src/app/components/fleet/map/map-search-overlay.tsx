import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { SEARCH_INDEX, type GuideResult, type PackageResult, type SearchResultItem } from "../../../data/search-index";
import { GuideRow, PackageRow } from "../search/search-result-row";

interface MapSearchOverlayProps {
  onSelect: (item: SearchResultItem) => void;
}

/** Floating search field anchored over the expanded map — same index and
 *  result rows as the global search modal (P-04), same click behavior. */
export function MapSearchOverlay({ onSelect }: MapSearchOverlayProps) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return SEARCH_INDEX.filter((item) => item.searchText.includes(q)).slice(0, 20);
  }, [query]);

  const guides = results.filter((i): i is GuideResult => i.kind === "guide");
  const packages = results.filter((i): i is PackageResult => i.kind === "package");
  const open = query.trim() !== "";

  return (
    <div className="w-full max-w-md">
      <div
        className="flex items-center gap-2.5 border"
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--fleet-border)",
          borderRadius: "var(--radius-component)",
          padding: "9px 12px",
          boxShadow: "0 2px 8px rgba(31,36,33,0.1)",
        }}
      >
        <Search size={16} style={{ color: "var(--text-disabled)", flexShrink: 0 }} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar guía, paquete, cliente o vuelo"
          className="min-w-0 flex-1 bg-transparent outline-none"
          style={{ color: "var(--text-primary)", fontSize: 13.5 }}
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            aria-label="Limpiar búsqueda"
            className="grid shrink-0 place-items-center rounded-md"
            style={{ color: "var(--text-secondary)", width: 22, height: 22 }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {open && (
        <div
          className="mt-2 overflow-y-auto border"
          style={{
            backgroundColor: "var(--card-bg)",
            borderColor: "var(--fleet-border)",
            borderRadius: "var(--radius-component)",
            maxHeight: "min(60vh, 420px)",
            boxShadow: "0 4px 16px rgba(31,36,33,0.14)",
          }}
        >
          {guides.length === 0 && packages.length === 0 ? (
            <div className="px-3 py-6 text-center">
              <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                No se encontraron resultados para "{query.trim()}".
              </span>
            </div>
          ) : (
            <div className="py-1">
              {guides.length > 0 && (
                <>
                  <div className="px-3 pb-1 pt-2">
                    <span style={{ color: "var(--text-secondary)", fontSize: 11.5, fontWeight: 600 }}>
                      Guías ({guides.length})
                    </span>
                  </div>
                  <ul className="flex flex-col">
                    {guides.map((item) => (
                      <GuideRow key={`guide-${item.shipmentId}`} item={item} onSelect={onSelect} />
                    ))}
                  </ul>
                </>
              )}
              {packages.length > 0 && (
                <>
                  <div className="px-3 pb-1 pt-2">
                    <span style={{ color: "var(--text-secondary)", fontSize: 11.5, fontWeight: 600 }}>
                      Paquetes ({packages.length})
                    </span>
                  </div>
                  <ul className="flex flex-col">
                    {packages.map((item) => (
                      <PackageRow key={`package-${item.shipmentId}-${item.packageCode}`} item={item} onSelect={onSelect} />
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
