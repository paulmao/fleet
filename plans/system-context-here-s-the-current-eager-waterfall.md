# Fleet — Dashboard principal (P-01)

## Context
We're building the main dashboard (P-01) for **Fleet**, a real-time shipment-tracking
web app for cargo companies in the Dominican Republic. The operator must see the state of
all active shipments without navigating between screens (RU-01/RU-03: max 3 interactions),
and identify the most urgent shipment/alert in under 5 seconds (RU-02) using strong visual
hierarchy (color + size). Spec source: `src/imports/pasted_text/fleet-dashboard-p01.md`.

Two color systems must stay visually distinct on the same card:
- **Modality tags** (aéreo/marítimo/courier/terrestre) — pill with icon + fill + border.
- **Status badges** (documentado → ... → entregado / incidencia) — semantic palette, same
  pill pattern but different colors.

### Current-state findings (important)
- `@make-kits/fleet-ui-kit@0.0.2` is in `package.json` but **not installed** in
  `node_modules`. Its `guidelines/` (setup.md, Guidelines.md) could not be read yet.
- `src/styles/globals.css` and `src/styles/fonts.css` are **empty**;
  `src/styles/theme.css` still holds the **default Figma Make tokens**
  (`--primary: #030213`, etc.) — **not** the Fleet tokens.
- `src/styles/index.css` imports only `fonts.css` + `tailwind.css`. It does **not** import
  `theme.css` or `globals.css` — the token import chain must be verified/fixed.
- `react-leaflet`/`leaflet` are not installed.

## Phase 0 — Design system + tokens (do first, mandatory)
1. `pnpm install` so `@make-kits/fleet-ui-kit` materializes in `node_modules`.
2. Read by exact path (symlinks — no glob/find without `-L`):
   `node_modules/@make-kits/fleet-ui-kit/guidelines/setup.md`, then `Guidelines.md`, then
   every `.md` it references. Execute all setup steps against THIS project and verify the
   kit appears installed.
3. Catalog which primitives the kit exposes (Button, Card, Badge, Avatar, Tabs/Chips,
   IconButton, etc.). **Use kit components for every UI element that has a match**; only
   build custom when the kit lacks one, and then build on kit/token primitives.
4. **Tokens → CSS variables.** Add the exact Fleet tokens from the spec as CSS custom
   properties so the user can restyle by editing CSS. Put brand/semantic/modality/ink
   tokens in `src/styles/globals.css` (currently empty) and expose them to Tailwind via an
   `@theme inline` block so utility classes resolve. If the kit's setup already writes
   these tokens, merge instead of duplicating. Ensure `index.css` actually imports the
   token file. Tokens to define (verbatim from spec):
   - Brand: `--brand-blue #185FA5`, `--brand-blue-dark #0C447C`, `--brand-blue-light #E6F1FB`,
     `--brand-green #1D9E75`, `--brand-green-dark #0F6E56`, `--brand-green-light #E1F5EE`.
   - Semantic state (text/bg/border): éxito, atención, error, informativo, neutral.
   - Modality (border-icon/bg/text): aéreo, marítimo, courier #534AB7/#EEEDFE/#3C3489,
     terrestre #D85A30/#FAECE7/#993C1D.
   - Ink/grays: `--text-primary #1F2421`, `--text-secondary #5F5E5A`,
     `--text-disabled #B4B2A9`, `--border #E2E5E9`, `--app-bg #F7F9FB`, `--card #FFFFFF`.
   - Radius: 8px components / 12px cards / pill tags+badges. Thin 0.5–1px borders, no
     heavy shadows, no gradients.
5. **Fonts (only in `fonts.css`):** add Inter import at top of `src/styles/fonts.css`
   (Google Fonts) and set it as the base family. Use **only** the CSS-defined font faces
   for all text.

## Phase 1 — Data + config (`src/app/data/`)
- `fleet-config.ts`: typed maps for the 4 modalities (label, icon from `lucide-react`:
  Plane/Ship/Package/Truck, CSS var names) and the 9 shipment statuses (label, semantic
  variant). Single source of truth so list, map and badges stay consistent.
- `mock-shipments.ts`: ~10–14 realistic DR shipments — tracking #, modality, status,
  origin→destination (Santo Domingo, Santiago, Puerto Plata, Caucedo, Miami, etc.),
  ETA, lat/lng for the map, and an `attention` flag/reason for 1–2 highlighted ones.
- `mock-alerts.ts`: recent alerts (retraso/retención/cambio de estado/incidencia aduanal)
  with severity (error/atención/informativo) and affected shipment ref.

## Phase 2 — Components (`src/app/components/fleet/`)
- `modality-tag.tsx` — pill: icon + fill + border + text from modality tokens.
- `status-badge.tsx` — pill driven by semantic variant tokens (distinct from modality).
- `header.tsx` — blue (`--brand-blue`) bar ~56px: "Fleet" wordmark left; nav
  Envíos/Alertas/Reportes; notifications bell + user avatar right.
- `metric-cards.tsx` — 4 white cards (Total activos, En tránsito, Requieren atención,
  Incidencias): small top label + large number (22–24px) colored by semantic meaning.
- `modality-filter.tsx` — reusable chip row Todos/Aéreo/Marítimo/Courier/Terrestre in
  modality colors; "Todos" solid blue when active. Controlled via props (used in 2 places).
- `shipment-list.tsx` + `shipment-row.tsx` — left column. Each row: modality tag, tracking
  #, status badge, route (origen → destino), ETA or alert reason. Compact, one row per
  shipment, no horizontal scroll.
- `live-map.tsx` — left column card with `react-leaflet`:
  - `MapContainer` + light `TileLayer` (CartoDB Positron) centered on DR.
  - Modality filter chips **above** the map; filtering hides/shows point sets.
  - Two marker tiers via `divIcon`: small discrete dots in modality color for normal
    shipments; larger alert-colored markers (+ route `Polyline`) for the 1–2 attention
    shipments.
  - "Expandir mapa" expand icon button top-right (button only — full view NOT built).
- `alerts-panel.tsx` + `alert-item.tsx` — right column. Each alert: 3px left color band +
  tenuous same-color bg by severity (rojo/ámbar/azul), type + affected shipment. Outline
  blue "Ver todas las alertas" button at the end.

## Phase 3 — Assembly (`src/app/App.tsx`)
- App-level state: `activeModality` (shared by list filter) and a separate map modality
  filter. Layout: header → metric row → modality filter → two-column grid
  (left wider: live map + shipment list; right narrower: alerts panel). App bg
  `--app-bg`. Responsive: columns stack on narrow widths. Default export retained.

## Critical files
- Create/modify CSS: `src/styles/globals.css`, `src/styles/fonts.css`,
  `src/styles/index.css` (ensure token import), possibly `src/styles/theme.css` if the kit
  owns it.
- New: `src/app/data/*.ts`, `src/app/components/fleet/*.tsx`.
- Edit: `src/app/App.tsx`.
- `package.json` — add `leaflet` + `react-leaflet@^4` (React 18 compatible).

## Dependencies to add
- `react-leaflet@^4` and `leaflet@^1.9` (+ leaflet CSS import). Pin v4 because v5 requires
  React 19; this project uses React 18.3.1. Icons via existing `lucide-react`.

## Verification
1. `pnpm install` succeeds; `@make-kits/fleet-ui-kit`, `leaflet`, `react-leaflet` present.
2. Dev server already running — load the preview surface (do NOT build, do NOT use
   localhost). Confirm: header bar blue, 4 metric cards, modality chips filter both list
   and map, shipment rows show distinct modality tag vs status badge, alerts panel bands by
   severity, leaflet light map renders with small + highlighted markers and a route line,
   "Expandir mapa" + "Ver todas las alertas" buttons present.
3. Most urgent shipment/alert is visually identifiable in <5s (RU-02): check size/color
   emphasis. Confirm no critical info hidden behind hover (RU-01/RU-03).
4. Grep for hardcoded hex in components — should reference CSS variables, not raw hex.
5. Resize to confirm responsive stacking; verify Inter is the rendered font.
