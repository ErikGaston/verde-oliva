# 001 — Login del admin (VO-3)

> **Última revisión:** 2026-12-21 · Sesión `[5b6865]` · Estado: 🔍 en Gate 1

Documento consolidado de las fases previas al código (encuadre + PRD + UX + plan técnico) del
workflow `/feature`. Feature chica y bien acotada, con **diseño ya aprobado** (mockup A1), así que se
consolida en un solo doc en vez de uno por fase.

---

## 0. Encuadre

- **Ticket:** VO-3 (camino crítico). Dep.: VO-2 (seed) → VO-1 (entorno). **Sin `.env`/DB todavía.**
- **Qué es:** la pantalla de inicio de sesión del panel y la **protección real** de `/admin`.
- **Por qué ahora:** destraba todo el admin; además, la mayor parte se puede construir sin la base.
- **Prototipo aprobado:** [`admin-login.html`](../../benchmark/mockups/diseno-final/admin-login.html)
  (A1, identidad Bricolage + Space Grotesk + oliva, 18/12/2026).

### Estado actual del código (ya scaffoldeado — no se rehace)

| Pieza | Archivo | Estado |
|---|---|---|
| Provider de credenciales (email + bcrypt contra `usuarios`) | `src/auth.ts` | ✅ completo |
| Config edge-safe + `authorized` que protege `/admin` | `src/auth.config.ts` | ✅ completo |
| Route handler de Auth.js | `src/app/api/auth/[...nextauth]/route.ts` | ✅ |
| Tipos de sesión con `rol` | `src/types/auth.d.ts` | ✅ |
| Tokens de diseño (oliva/crema/fuentes) | `src/app/globals.css` | ✅ |
| Página de login | `src/app/admin/login/page.tsx` | ⚠️ placeholder funcional, sin el diseño |
| Home del admin | `src/app/admin/page.tsx` | ⚠️ placeholder |
| **Middleware que activa la protección** | `src/middleware.ts` | ❌ **no existe** |

**Consecuencia clave:** sin `middleware.ts`, el `authorized` de `auth.config.ts` no corre. Hoy
`/admin` **no está protegido en runtime**. Es lo primero que arregla este ticket.

---

## 2. PRD (acotado)

- **Problema:** el operador/dueño necesita entrar al panel de forma segura; `/admin` no debe ser
  accesible sin sesión.
- **Usuario:** Gabi (dueño) y operadores. Entran desde la POS táctil 1366×768.
- **Alcance:** pantalla de login con el diseño aprobado + activación de la protección de `/admin` +
  layout protegido mínimo + cierre de sesión (ya existe, se mantiene).
- **No-alcance:** shell/navegación completa del admin (**VO-4**); recuperación de contraseña (no hay
  reset: el texto dice "pedísela al administrador" — correcto para el MVP); ABM de usuarios (**VO-13**).

### Historias y criterios de aceptación (Dado/Cuando/Entonces)

1. **Entrar con credenciales válidas**
   Dado un usuario sembrado · Cuando ingresa email + contraseña correctos y envía · Entonces queda
   logueado y va a `/admin`.
2. **Credenciales inválidas**
   Dado datos incorrectos · Cuando envía · Entonces vuelve al login con un mensaje accesible
   ("Credenciales inválidas") y **sin filtrar** si falló el email o la contraseña.
3. **Ruta protegida**
   Dado que no hay sesión · Cuando se abre cualquier `/admin/...` · Entonces redirige a `/admin/login`.
4. **Ya logueado**
   Dado una sesión activa · Cuando se abre `/admin/login` · Entonces redirige a `/admin`.
5. **Estado de envío**
   Cuando se envía el formulario · Entonces el botón se deshabilita y muestra "Entrando…" (no permite
   doble submit).

> **Verificación sin DB:** 2–4 (redirects, render, estados) se pueden comprobar sin base. La 1
> (entrar de verdad) y el seed **se difieren** hasta que Erik cree `.env` + Postgres.

### Reglas / seguridad
- Autenticación por **email** (el schema `usuarios` tiene `email` único; no hay username).
- Verificación de sesión **en el servidor** (middleware + `auth()`), no sólo escondiendo el link.
- Mensaje de error genérico (no revelar qué campo falló).
- Nada de secretos al cliente.

---

## 3. UX/UI

- **Prototipo:** `admin-login.html` (no se crea otro; está aprobado). Split-screen: panel de marca
  `olive-800` (izq, ~46%) + panel de formulario `cream` con borde redondeado (der), form centrado.
- **Campos:** identidad + contraseña (con toggle mostrar/ocultar) + botón "Entrar" grande (táctil,
  alto 56px) + ayuda "¿Olvidaste la contraseña? Pedísela al administrador".
- **Decisión de copy a confirmar (Gate 1):** el mockup rotula el primer campo **"Usuario"** con valor
  `gabi`, pero se entra con **email**. Ver pregunta del Gate 1.
- **Estados:** normal · foco (borde `olive-400`) · enviando (botón "Entrando…", deshabilitado) ·
  error (mensaje `role="alert"`) · contraseña visible/oculta.
- **Táctil/POS:** targets ≥48px, sin hover imprescindible, inputs altos. Pensado para 1366×768; en
  pantallas chicas colapsa a una columna para no romperse.
- **A11y:** `label` asociado a cada input, foco visible, contraste suficiente (`olive-600` sobre
  `cream`), español rioplatense.

---

## 4. Plan técnico

### Tareas
1. **`src/middleware.ts` (nuevo):** exporta el middleware de Auth.js a partir de `authConfig`
   (edge-safe, no importa DB ni bcrypt). `matcher` cubre `/admin/:path*` y excluye estáticos
   (`_next`, favicon, assets). Esto **activa** la protección ya escrita.
2. **`src/app/admin/login/page.tsx` (reescritura):** UI real del mockup con tokens (sin hex sueltos).
   Server Component + Server Action `signIn` (se mantiene la lógica actual). Panel de marca + form.
3. **`src/app/admin/login/_components/` (Client Components chicos):** `campo-password.tsx` (toggle
   ver/ocultar) y `boton-entrar.tsx` (`useFormStatus` para el estado "Entrando…"). Client sólo donde
   hay interacción real.
4. **Layout protegido:** con el middleware activo `/admin/*` ya exige sesión. Se agrega
   `src/app/admin/layout.tsx` mínimo (envoltura neutra); **el shell táctil completo es VO-4**.
5. **Limpieza:** `export const instant = false` no es API de Next (se ignora). Reemplazar por el
   patrón correcto (`export const dynamic = 'force-dynamic'` o quitarlo; leer `searchParams`/sesión ya
   fuerza dinámico) en `login/page.tsx` y `admin/page.tsx`, confirmando que el build no rompe.

### Datos / API
- **Sin cambios de schema ni migración.** Usa `usuarios` tal como está.

### Seguridad
- Middleware en el servidor; `authorize` ya hashea/compara con bcrypt; error genérico.

### Plan de pruebas
- `npx tsc --noEmit` · `npm run lint` · `npm run build` (todo sin DB).
- Render + redirects + estados: verificables con `next dev` (requiere al menos `AUTH_SECRET` en el
  entorno; la página de login no toca la DB hasta el submit).
- **Diferido a VO-1/VO-2:** login real (criterio 1) y seed.

### Riesgos
- Next 16 "Cache Components": asegurar que las rutas con sesión queden dinámicas (tarea 5).
- No colisiona con la sesión de público ([6ecea9], VO-17 landing): sólo toco `src/middleware.ts`,
  `src/app/admin/**` y `src/auth.*` si hiciera falta (no se prevé). Redirects quedan dentro de `/admin`.

---

## Gate 1
Pendiente de aprobación de Erik. Decisión abierta: rótulo del campo de identidad (ver arriba).
