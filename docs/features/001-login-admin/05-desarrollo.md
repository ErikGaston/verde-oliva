# 001 — Login del admin · Desarrollo (VO-3)

> **Última revisión:** 2026-12-21 · Sesión `[5b6865]` · Gate 1 aprobado (codear + rótulo "Email").

## Qué se hizo

| Archivo | Cambio |
|---|---|
| `src/app/admin/login/page.tsx` | **Reescrito**: UI real del mockup A1 (split-screen marca `olive-800` + form `cream`), Server Component, tokens (sin hex sueltos), responsive (el panel de marca se oculta en pantallas chicas), metadata. |
| `src/app/admin/login/actions.ts` | **Nuevo**: Server Action `autenticar` para `useActionState`. `signIn` credentials con `redirectTo:/admin`; `AuthError` → mensaje genérico ("Email o contraseña incorrectos."), preserva el email tipeado; el redirect de éxito se reenvía. |
| `src/app/admin/login/_components/formulario-login.tsx` | **Nuevo**: Client Component (interacción real). `useActionState` (estado + `isPending`), toggle ver/ocultar contraseña, botón "Entrando…" deshabilitado, labels asociados, `role="alert"` en el error, `autoFocus` en email. |
| `src/app/admin/layout.tsx` | **Nuevo**: layout base mínimo del admin (envoltura neutra). El shell táctil completo es VO-4. |

## Decisiones de implementación

- **Identidad por email** (Gate 1): rótulo "Email", `type=email`, `autoComplete="username"`.
- **Error genérico**: no revela si falló el email o la contraseña.
- **Preserva el email** ante error (React 19 resetea el form tras la action); la contraseña sí se limpia.
- Client Component sólo para el form; la página es Server Component y queda **estática** (no lee APIs
  dinámicas), compatible con `cacheComponents` de Next 16.

## Desvíos del plan (importantes)

1. **La protección de `/admin` ya existía** — no como `middleware.ts` sino como **`src/proxy.ts`**
   (Next 16 renombró "middleware" → "proxy"). Hace exactamente `NextAuth(authConfig).auth` con
   `matcher: ['/admin/:path*']`. La tarea 1 del plan (crear middleware) **no hacía falta**: se creó por
   error un `src/middleware.ts` duplicado, el build lo detectó (conflicto middleware/proxy) y **se
   borró**. La premisa "/admin no está protegido" era un error mío (busqué el nombre viejo del archivo).
2. **`export const instant = false` en `admin/page.tsx`**: se dejó **sin tocar**. Es una ruta
   placeholder de VO-4, hoy buildea, y con `cacheComponents` activo meterse con directivas de
   caching/dynamic ahí sería arriesgar fuera del alcance de VO-3. Queda anotado para VO-4.

## Validación (sin DB)

```
npx tsc --noEmit   → OK
npm run lint       → 0 errores, 0 warnings
npm run build      → OK · /admin/login es estática (○), Proxy (Middleware) activo, /admin dinámica (ƒ)
```

## Pendiente de QA (diferido a VO-1/VO-2)

- **Login real** (entrar con un usuario sembrado) — necesita `.env` + Postgres + seed.
- Verificación visual en navegador (opcional ahora: requiere al menos `AUTH_SECRET` en el entorno para
  levantar `next dev`, porque el proxy corre sobre `/admin/login`).
