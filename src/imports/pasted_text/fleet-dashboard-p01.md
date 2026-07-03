Diseña el dashboard principal (P-01) de Fleet, sistema web de rastreo de envíos en tiempo real para empresas de carga en República Dominicana. Light mode. Estilo sobrio pero no monótono, optimizado para reducir carga cognitiva en operadores que monitorean envíos toda su jornada laboral.

CONTEXTO DEL PRODUCTO
Fleet rastrea envíos en 4 modalidades: aérea, marítima, courier (paquetería con régimen DGA) y terrestre. El operador necesita ver el estado de todos sus envíos activos sin navegar entre pantallas (requisito RU-01, RU-03: máximo 3 interacciones para cualquier consulta).

DESIGN TOKENS — usar exactamente estos valores

Marca:
- Azul primario: #185FA5
- Azul oscuro (hover/texto): #0C447C
- Azul claro (fondos): #E6F1FB
- Verde acento: #1D9E75
- Verde oscuro (hover/texto): #0F6E56
- Verde claro (fondos): #E1F5EE

Semánticos de estado:
- Éxito: texto #0F6E56, fondo #E1F5EE
- Atención: texto #854F0B, fondo #FAEEDA, borde #BA7517
- Error: texto #A32D2D, fondo #FCEBEB, borde #E24B4A
- Informativo: texto #0C447C, fondo #E6F1FB, borde #378ADD
- Neutral: texto #444441, fondo #F1EFE8, borde #888780

Colores de modalidad (tags con icono + fondo + borde del mismo color, forma pill):
- Aéreo: borde/icono #185FA5, fondo #E6F1FB, texto #0C447C, icono avión
- Marítimo: borde/icono #1D9E75, fondo #E1F5EE, texto #0F6E56, icono barco
- Courier: borde/icono #534AB7, fondo #EEEDFE, texto #3C3489, icono paquete
- Terrestre: borde/icono #D85A30, fondo #FAECE7, texto #993C1D, icono camión

Tinta y grises:
- Texto primario: #1F2421
- Texto secundario: #5F5E5A
- Texto deshabilitado: #B4B2A9
- Borde: #E2E5E9
- Fondo de app: #F7F9FB
- Tarjetas: #FFFFFF
- Tipografía: Inter

ESTADOS DE ENVÍO (para badges de estado, distintos visualmente de los tags de modalidad)
Documentado (neutral) → Manifestado (informativo) → En tránsito (informativo) → Arribado (informativo) → En revisión aduanera (atención) → Retención/Retraso (atención) → En reparto (éxito claro) → Entregado (éxito sólido) → Incidencia (error)

ESTRUCTURA DE LA PANTALLA

1. Header superior, fondo azul primario (#185FA5), altura ~56px: logo "Fleet" (logotipo tipográfico, sin tagline) a la izquierda, navegación simple (Envíos / Alertas / Reportes), notificaciones y avatar de usuario a la derecha.

2. Fila de métricas resumen (4 tarjetas): Total activos, En tránsito, Requieren atención, Incidencias. Tarjeta blanca, número grande (22-24px) con color según semántico, label pequeño arriba.

3. Chips de filtro por modalidad: Todos / Aéreo / Marítimo / Courier / Terrestre, usando los colores de modalidad de arriba. Estado "Todos" en azul primario sólido cuando está activo.

4. Layout principal en dos columnas:

COLUMNA IZQUIERDA (más ancha) — Lista de envíos activos:
Cada fila es una tarjeta blanca con: tag de modalidad (icono+color), número de guía/tracking, badge de estado de envío, ruta (origen → destino), ETA o motivo de alerta si aplica. Diseño compacto, una fila por envío, sin necesitar scroll horizontal.

COLUMNA DERECHA (más angosta) — Panel de alertas activas:
Lista de alertas recientes (retrasos, retenciones, cambios de estado, incidencias aduanales), cada una con una banda lateral de color de 3px según severidad (rojo=incidencia, ámbar=atención, azul=informativo) y fondo tenue del mismo color. Texto: tipo de alerta + envío afectado. Botón "Ver todas las alertas" al final, estilo outline azul.

5. MAPA EN VIVO (pieza nueva, importante) — insertar como tarjeta dentro de la columna izquierda, encima o debajo de la lista de envíos:
- Mapa pequeño (estilo flightradar/marinetraffic pero en light mode, no dark mode)
- Chips de filtro por modalidad ARRIBA del mapa (mismos 4 colores: aéreo/marítimo/courier/terrestre) para evitar saturación visual cuando se muestran muchos puntos a la vez — el operador filtra por modalidad antes de ver los puntos
- Mix de dos tipos de puntos: 1-2 envíos "destacados" (los que requieren atención: retraso o retención) con mayor énfasis visual — punto más grande, color de alerta, posiblemente su línea de ruta visible — y el resto de envíos activos como puntos más pequeños/discretos en su color de modalidad
- Botón "Expandir mapa" o ícono de expandir en la esquina, que llevaría a una vista de mapa completo con filtros avanzados (esa vista completa NO la diseñes ahora, solo el botón que indica la salida)

REQUISITOS DE USABILIDAD A RESPETAR
- RU-02: la alerta o envío más urgente debe identificarse en menos de 5 segundos — usar jerarquía visual fuerte (color + tamaño), no solo texto
- RU-01/RU-03: toda la información clave visible sin clics adicionales; nada crítico escondido en hover o en una segunda pantalla
- Mantener máxima separación visual entre "color de modalidad" (tags, siempre con icono+fondo+borde) y "color de estado" (badges, mismo patrón pero paleta semántica) — son dos sistemas de color distintos que conviven en la misma tarjeta y no deben confundirse

TONO VISUAL
Sobrio pero no monótono. Mucho aire/whitespace. Bordes finos (0.5-1px) en vez de sombras pesadas. Esquinas redondeadas suaves (8px en componentes, 12px en tarjetas, 12px/pill en tags y badges). Nada de gradientes ni efectos decorativos — el color comunica información, no decora.