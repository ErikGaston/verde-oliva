# 004 — Aumento de precio por rubro (VO-6)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]`

Incremento del patrón ya aprobado (admin UI con datos de muestra, persistencia en stub hasta VO-1).
Diseño aprobado (mockup A8). No hubo decisión de producto abierta → se construyó directo (regla
"incrementos de lo aprobado van directo").

## Encuadre
- **Ticket:** VO-6. Dep.: VO-5 ✅. Reemplaza el placeholder `/admin/productos/aumento`.
- **Qué es:** subir de una vez el precio a todos los productos de un rubro, por porcentaje o monto fijo,
  con **vista previa** del antes/después antes de aplicar.
- **Prototipo:** [A8 aumento](../../benchmark/mockups/diseno-final/admin-aumento-rubro.html).

## Alcance
- Panel: elegir rubro, tipo (porcentaje / monto fijo) y valor.
- **Vista previa en vivo**: por cada producto del rubro, precio actual → precio que queda.
- Botón "Aplicar a los N productos".
- **No-alcance:** persistencia real (VO-1); rubros como entidad (VO-21 — el rubro es `categoria`).

## Reutiliza (no reinventar)
- `aplicarAumento` y el tipo `Aumento` (`src/lib/precios/aumento.ts`, sesión [6ecea9]).
- `precioCorto` y `pesosACentavos` (`src/lib/dinero.ts`).
- `PRODUCTOS_MUESTRA` / `RUBROS_MUESTRA` (`_datos-muestra.ts` de VO-5).

## Técnico
- `productos/aumento/page.tsx` (Server) → `<AumentoRubro>` (Client) con el preview reactivo.
- `aplicarAumentoARubro` en `productos/acciones.ts` (`'use server'`): **stub**, valida rubro + valor y
  devuelve `pendiente`. TODO (VO-1): `auth()` + update masivo del rubro.
- El preview usa `aplicarAumento` directamente en el cliente (función pura, sin deps de servidor).

## Gate 1
No se abrió un Gate 1 nuevo: la decisión de enfoque (stub, sin DB, reutilizar `src/lib`) ya estaba
aprobada para el carril admin (VO-5). Erik confirmó "seguí con VO-6".
