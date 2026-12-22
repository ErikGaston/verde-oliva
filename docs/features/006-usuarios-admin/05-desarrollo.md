# 006 — Usuarios / staff del admin · Desarrollo (VO-13)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]` · Gate 1 aprobado (diseño por mockup + full-screen).

## Qué se hizo

| Archivo | Cambio |
|---|---|
| `docs/benchmark/mockups/diseno-final/admin-usuarios.html` | **Nuevo mockup** (lista) — aprobado por Erik. |
| `docs/benchmark/mockups/diseno-final/admin-usuario-form.html` | **Nuevo mockup** (form) — aprobado por Erik. |
| `src/app/admin/(panel)/_components/rail-admin.tsx` | **+** ítem "Usuarios" en el rail, **solo si `rol === 'admin'`** (badge "Admin"); `hrefActivo` ahora considera el set visible. |
| `src/app/admin/(panel)/usuarios/page.tsx` | **Nuevo**: lista (nombre con avatar, email, rol badge, editar) a **ancho completo** y que **llena el alto**. |
| `src/app/admin/(panel)/usuarios/_components/form-usuario.tsx` | **Nuevo** (Client): form alta/edición (nombre, email, contraseña, rol) en 2 columnas, `useActionState`, eliminar vía `form=`. |
| `src/app/admin/(panel)/usuarios/acciones.ts` | **Nuevo** (`'use server'`): `guardarUsuario` + `eliminarUsuario`. **Stubs**: validan con `usuarioInputSchema`, no persisten. |
| `src/app/admin/(panel)/usuarios/nuevo/page.tsx` · `[id]/page.tsx` | **Nuevos**: alta y edición (usuario de muestra por id; `notFound()` si no existe). |
| `src/app/admin/(panel)/usuarios/_datos-muestra.ts` | **Nuevo**: usuarios de muestra (`Pick` del schema, **sin el hash**) + `ROL_LABEL`. |

## Decisiones / desvíos
1. **Full-screen** (feedback de Erik, 22/12): la lista va a ancho completo y su panel llena el alto;
   el form usa 2 columnas en vez de una caja angosta. **Se apartó de los mockups**, que tenían cajas
   angostas con margen vacío. Regla guardada para todo el admin.
2. **Rail admin-only**: "Usuarios" solo lo ve `rol === 'admin'`; un operador no ve el ítem ni la ruta
   debería dejarlo entrar (chequeo real de rol en las acciones, pendiente VO-1).
3. **Contraseña en edición opcional**: en blanco = no se cambia (se valida todo menos la contraseña
   con `usuarioInputSchema.omit({ password: true })`).
4. **Seguridad**: la vista nunca trae ni muestra el `passwordHash`; las acciones no loguean la
   contraseña. TODO (VO-1): `auth()` + rol `admin`, hash bcrypt (patrón en `src/auth.ts`), email `unique`.
5. **Reutiliza** `usuarioInputSchema` / `rolUsuarioSchema` (`src/lib/validaciones/usuario.ts`, [6ecea9]).

## Validación (sin DB)
```
npm run build      → OK · /admin/usuarios (ƒ), /[id] (◐ PPR), /nuevo (ƒ)
npx tsc --noEmit   → OK
npm run lint       → 0 problemas
```
**Verificación visual:** se revisaron los **mockups** en navegador (aprobados). La pantalla real está
detrás del login; sin usuario sembrado (VO-1) no hay sesión para verla.

## Pendiente (diferido a VO-1)
- Enganchar `guardarUsuario`/`eliminarUsuario` a la base con `auth()` + rol admin + bcrypt + `unique`.
- No permitir borrar al último admin ni al usuario de la sesión.
- Traer usuarios reales (hoy, datos de muestra) y verificación visual autenticada.
