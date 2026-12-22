# 006 — Usuarios / staff del admin (VO-13)

> **Última revisión:** 2026-12-22 · Sesión `[5b6865]` · Estado: 🔍 en Gate 1

Primer ticket del admin **sin mockup previo**: el diseño se define en este `/feature`. Se sigue el
lenguaje visual ya aprobado (login, inicio, productos): mismo rail, mismos tokens, lista + form como
en productos.

## 0. Encuadre
- **Ticket:** VO-13. Dep.: VO-4 ✅. Independiente de VO-7/VO-8 (no pisa a nadie).
- **Qué es:** ABM del staff que entra al admin (nombre, email, contraseña, rol `admin`/`operador`).
  Reemplaza el alta de usuarios que hacía el sistema viejo (sin las contraseñas en texto plano del legacy).

## 2. PRD
- **Usuario:** solo el **admin** (Gabi) administra staff; un `operador` no debería ver ni entrar acá.
- **Alcance:** listar usuarios; alta (nombre, email, contraseña, rol); edición (incluye cambiar rol y,
  opcional, resetear contraseña); baja.
- **No-alcance:** persistencia real y hash (VO-1 + bcrypt, ya hay patrón en `src/auth.ts`);
  recuperación de contraseña; invitaciones por email.

### Criterios de aceptación
1. La lista muestra nombre, email y rol (badge) de cada usuario; con acceso a editar.
2. El alta valida con `usuarioInputSchema` (email válido, contraseña ≥ 8); email duplicado se detecta
   en el server (real en VO-1, por la restricción `unique`).
3. En edición, la contraseña es **opcional**: en blanco = no se cambia.
4. **Seguridad:** la pantalla y sus acciones son solo para rol `admin`; nunca se muestra ni se loguea
   el hash ni la contraseña. (Chequeo de `auth()` + rol real en VO-1; stub lo deja marcado.)

## 3. UX/UI (a definir en Gate 1)
Propuesta, consistente con el admin existente:
- **Acceso:** nuevo ítem **"Usuarios"** en el rail, **visible solo si el rol es `admin`** (el rail ya
  recibe el `rol`). Icono de personas.
- **Lista** `/admin/usuarios`: tabla (nombre, email, rol, editar) + botón "Nuevo usuario".
- **Form** `/admin/usuarios/nuevo` y `/[id]`: nombre, email, contraseña (alta: obligatoria ≥8;
  edición: opcional con ayuda "dejala en blanco para no cambiarla"), rol (select admin/operador).
  Eliminar en edición.
- **Contraseña:** un solo campo (sin "repetir"): es staff interno y baja fricción en la POS táctil.

## 4. Plan técnico
- Rutas en `src/app/admin/(panel)/usuarios/`: `page.tsx` (lista) + `_components/` + `nuevo/page.tsx`
  + `[id]/page.tsx` + `acciones.ts` (stub) + `_datos-muestra.ts`.
- **Toca `_components/rail-admin.tsx`** (mi archivo de VO-4) para sumar el ítem admin-only.
- **Reutiliza:** `usuarioInputSchema`, `rolUsuarioSchema` (`src/lib/validaciones/usuario.ts`).
- **Stub** de crear/editar/eliminar: validan, no persisten; TODO (VO-1): `auth()` + rol `admin` + bcrypt.
- Datos de muestra: Gabi (admin) + un operador.

### Pruebas
- `tsc` + `lint` + `build`. Verificación visual autenticada: diferida a VO-1 (pantalla protegida).

## Gate 1 — aprobado (2026-12-22)
Erik revisó los **mockups HTML** (`admin-usuarios.html` + `admin-usuario-form.html`) en el navegador y
aprobó el diseño. Decisiones: **ítem "Usuarios" en el rail, solo visible para rol `admin`**; revisión
del diseño vía mockup primero. Feedback aplicado: **las pantallas ocupan el 100% del alto/ancho** (sin
cajas angostas con espacio muerto). Desarrollo en `05-desarrollo.md`.
