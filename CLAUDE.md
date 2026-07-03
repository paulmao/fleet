# Fleet — contexto del proyecto

Sistema web de rastreo de envíos en tiempo real, con enfoque de ergonomía cognitiva, para
empresas de carga en República Dominicana. TFG / Curso Monográfico, Ingeniería de Software,
UNAPEC 2026.

Léelo completo antes de tocar código — la mitad de los errores que se cometieron en este
proyecto antes de existir este archivo fueron por asumir en vez de preguntar.

## Alcance (cerrado, no renegociable sin que el usuario lo pida explícitamente)

- **Dentro:** carga aérea, carga marítima, courier aéreo (régimen DGA: RUA, manifiesto
  expreso, categorías A/B/C/D).
- **Fuera:** carga terrestre. **No la agregues bajo ninguna circunstancia**, aunque aparezca
  en código heredado o se mencione en algún documento fuente.
- 3 realidades operativas distintas que el modelo de datos y la navegación deben distinguir:
  carga aérea, courier aéreo, carga marítima.

### Deuda conocida: "terrestre" sigue en el código

El proyecto se migró desde un export de Figma Make que traía una 4ª modalidad
("terrestre"/`ground`) de una versión anterior al cierre de alcance. Sigue viva en
`fleet-config.ts` (`MODALITIES.ground`, `MODALITY_ORDER`), `mock-shipments.ts` y otros
lugares. **El usuario decidió explícitamente no tocarla todavía** — no la elimines por tu
cuenta, pregúntale primero. Es inconsistente entre pantallas (aparece en P-01 y P-03, está
excluida de P-04/P-06/P-07 y del mapa expandido) — queda documentado como hallazgo abierto,
no como bug a corregir de oficio.

## Fuente de verdad de diseño

Figma UI Kit: file key `bipuwM4UMi7W8dKX85PRpU` — páginas de text styles, effects, spacing,
icons, buttons, inputs, tabs, tags, checkbox, con variables de color y componentes reales.
Si tienes MCP de Figma disponible, léelo antes de generar UI nueva — no reconstruyas
componentes desde cero sin revisar los que ya existen ahí.

Los **tokens de diseño reales y ya implementados** están en `src/styles/globals.css` (única
fuente de verdad — no dupliques los valores aquí, léelos de ahí). Resumen: paleta cerrada de
marca (azul/verde), semánticos (éxito/atención/error/informativo/neutral), colores de
modalidad (aéreo/marítimo/courier — terrestre existe en el token pero no debe usarse en UI
nueva), tinta y grises, radius 8px/12px, tipografía Inter. Sin gradientes, sin sombras
pesadas, bordes finos 0.5–1px.

## Reglas de trabajo (innegociables, vienen del usuario)

1. Preguntar antes de asumir — agrupar todas las dudas en un solo mensaje antes de generar
   nada, no una por una.
2. No proyectar patrones de una pantalla a otra sin confirmación explícita.
3. No inventar datos de negocio reales — si falta algo, marcarlo "No especificado". Los
   datos **mock/demo** (nombres de operadores, envíos de ejemplo, etc.) sí se generan
   libremente porque todo el dataset ya es ficticio por diseño; cuando generes datos mock
   nuevos, sigue el estilo/realismo de los existentes (coordenadas geográficas reales,
   nombres de aeropuertos/puertos reales, formato de fecha consistente).
4. Señalar conflictos y gaps de forma directa antes de trabajar, sin suavizar.
5. Confirmar enfoque y estructura antes de cualquier entregable largo.
6. Trabajar solo con lo definido — nada de suposiciones de "cómo suelen ser estos sistemas".
7. Es un **prototipo/TFG** — inconsistencias de datos de demo (p. ej. una tendencia de 30
   días generada sintéticamente porque los datos reales solo cubren ~1 semana) no son
   defectos de usabilidad en este contexto. Sí lo son los defectos de interacción
   (accesibilidad, control del usuario, prevención de errores) — esos se corrigen igual que
   en un producto real.

## Stack técnico

React 18 + Vite + TypeScript + Tailwind v4 + react-router v7 + react-leaflet v4 (mapas) +
recharts (gráficos P-06) + lucide-react (iconos). Gestor de paquetes: **pnpm** (ver
`packageManager` en `package.json`). Sin backend — todo el estado vive en memoria/mock data,
se resetea al recargar la página salvo lo explícitamente guardado en módulos con registros
en memoria (ver `shipment-details.ts` → `addIncident`/`removeIncident`,
`reports-data.ts` → `addReportHistoryEntry`/`removeReportHistoryEntry`).

Para levantar el proyecto: `pnpm install && pnpm run dev`. Usa el tool de preview del
entorno (`preview_start` con `.claude/launch.json` ya configurado) en vez de Bash para
correr el dev server.

## Estructura

```
src/app/
  components/fleet/       — componentes por pantalla/feature (subcarpetas: detail/, alerts/,
                             reports/, managerial/, map/, search/, lot-guide/)
  data/                    — mock data + lógica de agregación, todo en TS puro (sin UI)
  routes.tsx               — rutas de react-router
src/styles/
  globals.css              — tokens de diseño (fuente de verdad), overrides de Leaflet, print CSS
```

Patrón consistente en `data/`: cada dataset mock vive en su archivo (`mock-shipments.ts`,
`mock-lot-guides.ts`, `alerts-data.ts`), con funciones `get*()` que derivan/computan en vez
de duplicar estado. `date-utils.ts` centraliza el parseo de fechas mock (formato
`"28 jun · 08:15"`) contra `MOCK_TODAY = 2026-07-02` — reutilízalo, no reimplementes parseo
de fechas en otro archivo.

## Estado de las pantallas

Las 7 pantallas + mapa expandido están **construidas y verificadas en navegador**:

| Pantalla | Ruta | Estado |
|---|---|---|
| P-01 Dashboard | `/` | Cerrado |
| P-02 Detalle de envío | `/shipment/:id` | Cerrado |
| P-03 Centro de alertas | `/alerts` | Cerrado |
| P-04 Búsqueda global | modal (Ctrl/Cmd+K, ícono en header) | Cerrado |
| P-05 Registro de incidencia | modal desde P-02 | Cerrado |
| P-06 Dashboard gerencial | `/management` (nav "Gerencial", menor jerarquía visual) | Cerrado |
| P-07 Módulo de reportes | `/reports` | Cerrado |
| Mapa expandido | modal desde P-01 y P-02 | Cerrado |
| Guía de lote (courier) | `/lot/:id` | Cerrado |

No hay pantallas pendientes de construir. El trabajo que queda es refinamiento (ver
siguiente sección) o lo que el usuario pida de nuevo.

## Hallazgos abiertos (de evaluaciones heurísticas, priorización explícita del usuario)

Corregidos y verificados en esta sesión: foco de teclado invisible (fix global en
`globals.css` vía `:focus-visible`), Escape cerrando dos capas a la vez en el mapa expandido,
filtro combinable del mapa sin diferenciación visual, historial de reportes sin poder
borrarse, incidencias registradas por el usuario sin poder deshacerse, rango de fechas sin
validar `desde ≤ hasta`.

**Quedan abiertos, por decisión consciente de alcance (no por descuido):**
- Sin error boundary a nivel de ruta — una URL inválida da el error crudo de React Router en
  inglés. Deprioritizado porque en una demo guiada por clics es poco probable que se dispare.
  Fix de bajo esfuerzo si se retoma: un `errorElement` en `routes.tsx`.
- Sin leyenda persistente de colores en el mapa (compacto y expandido).
- Sin navegación por teclado (flechas + Enter) en resultados de búsqueda (P-04 y el buscador
  del mapa expandido).
- Ayuda contextual casi ausente — solo existe el tooltip de "Información courier (régimen
  DGA)" en P-02. Es la heurística más débil del sistema.
- La tarjeta "Paquetes entregados (courier)" en P-06 enlaza a "Envíos activos" en P-07
  (filtrado a courier) porque P-07 no tiene un tipo de reporte de paquetes entregados. Label
  y destino no coinciden exactamente — limitación de alcance documentada, no un bug.

## Convenciones de UI ya establecidas (no reinventar)

- `ModalityTag` / `StatusBadge` — dos sistemas de color separados (modalidad vs. estado
  semántico), nunca se mezclan en el mismo componente visual.
- Filtros de modalidad: **selección única** (chips tipo radio) en todas las pantallas
  excepto el mapa expandido, que es el único **combinable** (multi-select) — está marcado
  visualmente como "COMBINABLE" con checkmarks para no confundirse con el resto.
- `DateRangeInputs` (componente compartido) — incluye validación `desde ≤ hasta` con mensaje
  inline. Reutilízalo en vez de crear otro selector de rango.
- Modales/drawers: todos cierran con Escape, clic fuera y botón X. Si un modal puede tener
  una "sub-capa" (ej. popup dentro de mapa), Escape debe cerrar la capa superior primero, no
  todo de golpe.
- Usuario de sesión mock: `SESSION_USER` en `src/app/data/session.ts` (nombre "J. Ramírez",
  iniciales "JR") — único punto de verdad, úsalo en vez de hardcodear un nombre en un
  componente nuevo.
- Colores en gráficos/mapas: Leaflet y Recharts no resuelven `var(--token)` de forma
  confiable en todos los contextos — usa `resolveColor()` de
  `src/app/components/fleet/map/marker-utils.ts` para convertir a hex en render time.

## Git

Repo: `https://github.com/paulmao/fleet.git`, rama `main`. `.gitignore` ya excluye
`node_modules/`, `dist/`, caché de Vite y archivos de entorno.
