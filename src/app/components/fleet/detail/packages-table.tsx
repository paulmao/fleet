import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import type { Package } from "../../../data/shipment-details";

const COLS = ["Código paquete", "Cliente", "Cód. cliente", "Descripción", "Cant. / Peso", "Valor FOB"];

interface PackagesTableProps {
  packages: Package[];
  onRowClick: (pkg: Package) => void;
}

export function PackagesTable({ packages, onRowClick }: PackagesTableProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return packages;
    return packages.filter(
      (p) =>
        p.packageCode.toLowerCase().includes(q) ||
        p.clientCode.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }, [packages, query]);

  return (
    <section
      className="border"
      style={{
        backgroundColor: "var(--card-bg)",
        borderColor: "var(--fleet-border)",
        borderRadius: "var(--radius-card)",
        padding: 20,
      }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 600 }}>
          Clientes y mercancía
        </h2>
        <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>
          {packages.length} paquetes
        </span>
      </div>

      {/* Search bar */}
      <div
        className="mb-3 flex items-center gap-2 border"
        style={{
          borderColor: "var(--fleet-border)",
          borderRadius: "var(--radius-component)",
          padding: "8px 12px",
          backgroundColor: "var(--app-bg)",
        }}
      >
        <Search size={15} style={{ color: "var(--text-disabled)", flexShrink: 0 }} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por código de paquete, cliente o descripción"
          className="min-w-0 flex-1 bg-transparent outline-none"
          style={{ color: "var(--text-primary)", fontSize: 13 }}
        />
      </div>

      {/* Table */}
      <div
        className="overflow-auto"
        style={{
          borderRadius: "var(--radius-component)",
          border: "1px solid var(--fleet-border)",
          maxHeight: 340,
        }}
      >
        <table className="w-full border-collapse" style={{ fontSize: 13 }}>
          <thead style={{ position: "sticky", top: 0 }}>
            <tr style={{ backgroundColor: "var(--app-bg)", borderBottom: "1px solid var(--fleet-border)" }}>
              {COLS.map((col) => (
                <th
                  key={col}
                  className="text-left"
                  style={{
                    color: "var(--text-secondary)",
                    fontWeight: 500,
                    padding: "8px 12px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={COLS.length}
                  style={{ color: "var(--text-secondary)", fontSize: 13, padding: "16px 12px", textAlign: "center" }}
                >
                  Sin resultados para "{query}"
                </td>
              </tr>
            ) : (
              filtered.map((pkg, i) => (
                <tr
                  key={pkg.packageCode}
                  className="cursor-pointer transition-colors hover:bg-[var(--brand-blue-light)]"
                  style={{ borderTop: i === 0 ? "none" : "1px solid var(--fleet-border)" }}
                  onClick={() => onRowClick(pkg)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onRowClick(pkg); } }}
                >
                  <td
                    style={{
                      padding: "9px 12px",
                      color: "var(--brand-blue-dark)",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {pkg.packageCode}
                  </td>
                  <td style={{ padding: "9px 12px", color: "var(--text-primary)", whiteSpace: "nowrap" }}>
                    {pkg.clientName}
                  </td>
                  <td
                    style={{
                      padding: "9px 12px",
                      color: "var(--text-secondary)",
                      whiteSpace: "nowrap",
                      fontFamily: "inherit",
                    }}
                  >
                    {pkg.clientCode}
                  </td>
                  <td style={{ padding: "9px 12px", color: "var(--text-primary)" }}>
                    {pkg.description}
                  </td>
                  <td
                    style={{ padding: "9px 12px", color: "var(--text-secondary)", whiteSpace: "nowrap" }}
                  >
                    {pkg.quantity}
                  </td>
                  <td
                    style={{
                      padding: "9px 12px",
                      color: "var(--text-primary)",
                      fontWeight: 500,
                      whiteSpace: "nowrap",
                      textAlign: "right",
                    }}
                  >
                    {pkg.fobValue}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
