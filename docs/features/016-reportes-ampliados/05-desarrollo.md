# 016 — Reportes ampliados · Desarrollo (VO-28)

> **Última revisión:** 2026-12-29 · Sesión `[5b6865]`

## Qué se hizo

### Lógica pura (`src/lib`)
| Archivo | Cambio |
|---|---|
| `reportes/ventas.ts` | +tipos `LineaVenta`/`PedidoAnalisis`/`ProductoVendido`/`GrupoVenta`/`PedidosEnHora` y funciones: `porcentajeCancelados`, `topProductos` (por cantidad, desempata por monto), `ventasPorRubro` (suma subtotales de línea), `ventasPorOrigen`, `ventasPorZona` (solo envíos), `pedidosPorHora`. Todo excluye cancelados menos `porcentajeCancelados` (los cuenta en el denominador). Aditivo: las funciones de VO-12 no se tocaron. |
| `reportes/ventas.test.ts` | +7 casos (todos los cortes + exclusión de cancelados + desempate + límite del top). |
| `fechas.ts` | +`horaCordoba(d)` (hora 0-23 en zona Córdoba, con guarda del "24" de medianoche) + test. |

**Decisión de diseño:** `pedidosPorHora` recibe el extractor de hora como parámetro (`hora: (d) => number`)
para que `ventas.ts` quede puro y testeable sin depender de `Intl`/`fechas.ts`. La UI le pasa `horaCordoba`.

### UI (`reportes/**`)
| Archivo | Cambio |
|---|---|
| `_datos-muestra.ts` | `PedidoReporteMuestra` ahora extiende `PedidoAnalisis` (suma `origen`, `zonaNombre`, `detalles[]`); 12 pedidos de muestra enriquecidos con líneas (nombre/categoría/cantidad/subtotal), origen y zona. |
| `_components/panel-reportes.tsx` | 4ª tarjeta **% cancelados**; fila de 2 columnas **Ventas por día \| Horas pico** (barras, pico resaltado en olivo oscuro); **Top de productos** (ranking con barras); **Ventas por…** con selector táctil **Rubro/Origen/Zona** (zona solo envíos). Etiquetas de origen locales. |

**Bug pre-existente arreglado:** las barras de "Ventas por día" (VO-12) no renderizaban — las columnas
flex no tenían alto, así que el `height: %` de la barra resolvía contra cero. Se agregó `h-full
justify-end` a las columnas (vale para "Ventas por día" y para "Horas pico" nuevo).

## QA (inline, 2026-12-23)
- `npx tsc --noEmit` → **0**. `npm run lint` → **0**. `npm run build` → **0** (ruta `/admin/reportes` ƒ).
- Suite **completa** → **106/106** (+8 nuevos: 7 de `ventas` + 1 de `horaCordoba`).
- **Verificado en Chrome** (ruta descartable, ya borrada): las 4 tarjetas, barras de Ventas por día y
  Horas pico (pico 20 h resaltado), Top productos con ranking correcto, y el desglose con los 3 cortes
  — Rubro, Origen (WhatsApp 57% / Mostrador 25% / Teléfono 17%) y Zona solo envíos (Centro / Nueva
  Córdoba / Alberdi / Güemes). Tabla de VO-12 intacta.

## No toca
- **Schema ni migración** (lee datos existentes). **Export** sigue en stub (VO-1). Nota VO-1: la
  categoría por línea sale del join con `productos`; snapshotearla solo si se quiere congelar histórico.

## Gate 2 — commit + push a `development`
Erik aprobó "directamente con /feature". Entregado = pusheado a `development` (Railway sin conectar).

## Actualización 2026-12-29 — con datos reales

> Reemplaza lo que arriba figura como pendiente de VO-1.

Commit `81e83af`. Todos los cortes salen de pedidos reales y van también al Excel. Se borraron los datos de
muestra.
