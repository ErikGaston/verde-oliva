# 001 — Landing pública (VO-17)

> **Última revisión:** 2026-12-21 · **Estado:** 🧪 lista para publicar · **Ticket:** VO-17 · **Sesión:** [8d8703]

## Qué se pide
Landing de entrada del local en `/`: presentación, cómo pedir y datos de contacto. Mobile-first.
Punto de llegada del cliente, desde donde entra al menú.

## Diseño
**Ya aprobado** (Erik, 18/12/2026): `docs/benchmark/mockups/diseno-final/publica-landing.html`.
No se rediseña; se portea fiel con los tokens centralizados (como se hizo con el menú).

## Decisiones de este encuadre (21/12/2026)
- **Proceso: compacto.** Se saltea benchmark (es presentacional) y se usa el mockup aprobado como
  diseño. PRD breve + plan + Gate 1 + desarrollo + review + QA. Los gates y QA **no** se saltean.
- **Datos del local: placeholders marcados.** El horario, el WhatsApp y la dirección/zona son
  **datos reales que todavía no están** (los trae Gabi). Van en `config-local.ts` marcados como
  EJEMPLO y se cablean cuando Erik los pase. No bloquea el desarrollo.
- **No se publica el número personal de Erik.** El mockup trae "351 382 3066" (su número personal);
  **no se hornea**. La landing muestra el `whatsapp` de `config-local.ts` (placeholder), nunca un
  dato personal.

## Alcance
**Entra:**
- Ruta `/` = landing (Server Component, presentacional; contenido desde `config-local.ts`).
- **Mover el menú actual de `/` a `/menu`** (reconcilia la ruta con el mapa de pantallas).
- Secciones del mockup: hero (logo, estado, nombre, tagline, CTA "Ver el menú" → `/menu`),
  "Cómo pedir" (3 pasos), "El local" (dirección/zona, horario, WhatsApp), pie ("Pagás al recibir").

**No entra (y por qué):**
- **Lógica de horarios en vivo** ("abierto hasta las HH:MM", "cocina hasta…"): es **VO-23**
  (horarios + aviso "cerrado"). Acá el chip es **"Abierto"/"Cerrado"** desde `config.abierto`,
  estático. Desvío justificado del mockup.
- Lectura de datos desde la base (no hay DB; la landing no la necesita).
- SEO/metadata avanzada más allá del title/description ya existentes.

## Dependencias y notas
- Sin dependencia bloqueante (VO-17 Dep. = "—"). No necesita la DB.
- Reutiliza tokens de `globals.css` y fuentes de `layout.tsx` (ya existen).
- **Tarea cruzada:** mover el menú a `/menu` deja la cara pública navegable: `/` → `/menu` →
  carrito → WhatsApp.
- **Pendiente de proceso:** quedan sin commitear los cambios del checkout de hoy (whatsapp.ts,
  whatsapp.test.ts, menu-publico.tsx). Se resuelve en el Gate 2 con el OK de Erik.

## Gate 1 — ✅ Aprobado (Erik, 21/12/2026)
Aprobado con el alcance de arriba (proceso compacto, placeholders marcados, menú a `/menu`).

## Desarrollo + QA (21/12/2026)
**Archivos:**
- `src/components/publico/landing.tsx` — landing (Server Component), porteada del mockup con tokens.
- `src/app/page.tsx` — ahora renderiza la landing.
- `src/app/menu/page.tsx` — el menú, movido de `/` a `/menu` (con metadata propia).
- `src/lib/config-local.ts` — campos de la landing (ciudad, reparto, tagline, horario, teléfono
  display) **marcados EJEMPLO**; sin número personal.

**Desvío del mockup (justificado):** el chip "Abierto hasta las 00:30" se simplificó a
"Abierto"/"Cerrado" desde `config.abierto`. La lógica horaria en vivo es **VO-23**.

**QA — verde:** `tsc --noEmit` OK · `lint` OK · 28 tests OK · `build` OK (`/` y `/menu` estáticos).
Prueba visual en Chrome: landing fiel al mockup, datos placeholder (no el número personal), CTA
"Ver el menú" → `/menu`, el menú sigue operativo en su nueva ruta.

## Gate 2
Pendiente de Erik (commit + push). El push a `development` quedó bloqueado por el clasificador de
auto-mode ("fuga de información sensible"); requiere que Erik lo habilite.
