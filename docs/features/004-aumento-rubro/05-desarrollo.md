# 004 — Aumento por rubro · Desarrollo (VO-6)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]`

## Qué se hizo

| Archivo | Cambio |
|---|---|
| `src/app/admin/(panel)/productos/aumento/page.tsx` | **Reemplaza el placeholder**: header + `<AumentoRubro>`. |
| `src/app/admin/(panel)/productos/_components/aumento-rubro.tsx` | **Nuevo** (Client): panel (rubro, tipo porcentaje/monto, valor) + **vista previa en vivo** del antes→después con `aplicarAumento`. |
| `src/app/admin/(panel)/productos/acciones.ts` | **+** `aplicarAumentoARubro` (`'use server'`): stub, valida rubro + valor, devuelve `pendiente`. |

## Decisiones / desvíos
1. **Stub de aplicar** (mismo patrón que VO-5): valida pero no persiste hasta VO-1.
2. **Preview en el cliente**: `aplicarAumento` es pura, así que se usa directo en el componente para
   recalcular en vivo al tipear; el servidor solo validará y persistirá (VO-1).
3. **Conteo por rubro desde la muestra**: el select muestra "(N productos)" calculado de
   `PRODUCTOS_MUESTRA`; rubros sin productos se ocultan.

## Validación (sin DB)
```
npm run build      → OK (16 rutas; /admin/productos/aumento ƒ)
npx tsc --noEmit   → OK
npm run lint       → 0 problemas
```
**Sin verificación visual**: `/admin/**` protegido; sin login real (VO-1) no hay sesión para la pantalla.

## Pendiente (diferido a VO-1)
- `aplicarAumentoARubro`: `auth()` + update masivo real de los precios del rubro.
- Traer productos reales (hoy, datos de muestra).
- Verificación visual autenticada.
