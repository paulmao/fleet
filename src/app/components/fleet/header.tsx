import { useEffect, useMemo, useState } from "react";
import { Bell, Radar, Search } from "lucide-react";
import { Link, useLocation } from "react-router";
import { ALERTS_FULL } from "../../data/alerts-data";
import { SESSION_USER } from "../../data/session";
import { SearchModal } from "./search/search-modal";

const NAV = [
  { label: "Envíos", to: "/" },
  { label: "Alertas", to: "/alerts" },
  { label: "Reportes", to: "/reports" },
];

// Lower visual priority than the primary nav — separate audience (Gerencia),
// not part of the operator's everyday flow.
const SECONDARY_NAV = [{ label: "Gerencial", to: "/management" }];

export function Header() {
  const { pathname } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  // "Envíos" covers the dashboard and its child pages (detail, lot guide).
  function isActive(to: string) {
    if (to === "/") {
      return pathname === "/" || pathname.startsWith("/shipment") || pathname.startsWith("/lot");
    }
    return pathname.startsWith(to);
  }

  // Derived from the alerts data (initial state) instead of a hardcoded number.
  const pendingAlerts = useMemo(() => ALERTS_FULL.filter((a) => !a.attended).length, []);

  const isMac = typeof navigator !== "undefined" && /Mac/i.test(navigator.platform);

  // Cmd/Ctrl+K opens search from anywhere in the app.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className="flex items-center justify-between gap-4 px-4 md:px-6"
      style={{
        height: 56,
        backgroundColor: "var(--brand-blue)",
        borderBottom: "1px solid var(--brand-blue-dark)",
      }}
    >
      {/* Brand + primary nav */}
      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center gap-2.5" style={{ textDecoration: "none" }}>
          <span
            className="grid shrink-0 place-items-center"
            style={{
              width: 30,
              height: 30,
              borderRadius: "var(--radius-component)",
              backgroundColor: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.28)",
            }}
          >
            <Radar size={16} color="#fff" strokeWidth={2.25} />
          </span>
          <span style={{ color: "#fff", fontSize: 19, fontWeight: 700, letterSpacing: "-0.01em" }}>
            Fleet
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map(({ label, to }) => {
            const active = isActive(to);
            return (
              <Link
                key={label}
                to={to}
                className={`rounded-full px-3.5 py-1.5 transition-colors ${
                  active ? "" : "hover:bg-[rgba(255,255,255,0.12)]"
                }`}
                style={{
                  color: active ? "var(--brand-blue-dark)" : "rgba(255,255,255,0.85)",
                  backgroundColor: active ? "#fff" : "transparent",
                  fontSize: 13.5,
                  fontWeight: active ? 600 : 500,
                  textDecoration: "none",
                  lineHeight: 1,
                }}
              >
                {label}
              </Link>
            );
          })}

          <span
            className="mx-1.5"
            style={{ width: 1, height: 16, backgroundColor: "rgba(255,255,255,0.22)" }}
            aria-hidden
          />

          {SECONDARY_NAV.map(({ label, to }) => {
            const active = isActive(to);
            return (
              <Link
                key={label}
                to={to}
                className="rounded-full px-3 py-1.5 transition-colors hover:bg-[rgba(255,255,255,0.1)]"
                style={{
                  color: active ? "#fff" : "rgba(255,255,255,0.6)",
                  fontSize: 12.5,
                  fontWeight: active ? 600 : 400,
                  textDecoration: active ? "underline" : "none",
                  textUnderlineOffset: 3,
                  lineHeight: 1,
                }}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Search + notifications + user */}
      <div className="flex items-center gap-3">
        {/* Search field look-alike — clicking opens the same global search modal. */}
        <button
          onClick={() => setSearchOpen(true)}
          className="hidden items-center gap-2 transition-colors hover:bg-[rgba(255,255,255,0.18)] md:flex"
          style={{
            width: 250,
            height: 34,
            backgroundColor: "rgba(255,255,255,0.12)",
            border: "1px solid rgba(255,255,255,0.24)",
            borderRadius: "var(--radius-component)",
            padding: "0 8px 0 10px",
          }}
          aria-label="Buscar"
        >
          <Search size={14} style={{ color: "rgba(255,255,255,0.75)", flexShrink: 0 }} />
          <span
            className="flex-1 truncate text-left"
            style={{ color: "rgba(255,255,255,0.75)", fontSize: 13 }}
          >
            Buscar guía, paquete, cliente…
          </span>
          <kbd
            style={{
              backgroundColor: "rgba(255,255,255,0.14)",
              border: "1px solid rgba(255,255,255,0.22)",
              borderRadius: 4,
              padding: "2px 5px",
              fontSize: 10.5,
              fontWeight: 500,
              color: "rgba(255,255,255,0.85)",
              fontFamily: "inherit",
              lineHeight: 1,
              whiteSpace: "nowrap",
            }}
          >
            {isMac ? "⌘ K" : "Ctrl K"}
          </kbd>
        </button>

        {/* Compact icon trigger on small screens */}
        <button
          onClick={() => setSearchOpen(true)}
          className="grid place-items-center rounded-md p-2 transition-colors hover:bg-[rgba(255,255,255,0.12)] md:hidden"
          style={{ color: "#fff" }}
          aria-label="Buscar"
        >
          <Search size={18} />
        </button>

        <span
          className="hidden md:block"
          style={{ width: 1, height: 22, backgroundColor: "rgba(255,255,255,0.24)" }}
          aria-hidden
        />

        <Link
          to="/alerts"
          className="relative grid place-items-center rounded-md p-2 transition-colors hover:bg-[rgba(255,255,255,0.12)]"
          style={{ color: "#fff" }}
          aria-label={`Notificaciones — ${pendingAlerts} pendientes`}
        >
          <Bell size={18} />
          {pendingAlerts > 0 && (
            <span
              className="absolute grid place-items-center rounded-full px-1"
              style={{
                top: 2,
                right: 2,
                height: 16,
                minWidth: 16,
                backgroundColor: "var(--state-error-border)",
                border: "1.5px solid var(--brand-blue)",
                color: "#fff",
                fontSize: 10,
                fontWeight: 600,
                lineHeight: 1,
              }}
            >
              {pendingAlerts}
            </span>
          )}
        </Link>

        <div
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
          style={{
            backgroundColor: "var(--brand-blue-dark)",
            border: "1px solid rgba(255,255,255,0.28)",
            color: "#fff",
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 600 }}>{SESSION_USER.initials}</span>
        </div>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
