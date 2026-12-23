# Landing desktop + datos reales (sobre VO-17)

**Última revisión:** 2026-12-23 · Sesión [ce3654]

Feature nueva sobre la landing (VO-17, ya hecha): Erik pidió (23/12) una **versión desktop amplia**
con **más info** y el **mapa del local**. La **móvil no cambia** (aprobada): es **progressive
enhancement** desde `lg`. Benchmark y propuesta de estructura:
[`docs/benchmark/2026-12-23-landing-publica.md`](../../benchmark/2026-12-23-landing-publica.md).

Gate 1: Erik dio el go directo en la sesión + la decisión de diseño de las fotos ("dejala vacía tipo
gris de que va una foto"). Build + verificación en Chrome en vez de prototipo aparte (es público, se
ve sin login).

## Qué se construyó

- `src/components/publico/landing-desktop.tsx` (**nuevo**): layout ancho (`max-w-6xl`) con header
  sticky (logo + badge + teléfono + CTA), **hero** en 2 columnas (panel oliva con nombre/tagline/CTA +
  **placeholder gris de foto**), **"Cómo pedir"** en 3 columnas, **"Un vistazo al menú"** (4 rubros
  reales con placeholder de foto), **"El local"** con **mapa de Google embebido** (iframe
  `maps.google.com/...&output=embed`, sin API key) + dirección/horario/WhatsApp, **franja de pagos** y
  **footer con NAP**.
- `src/components/publico/landing.tsx`: la móvil queda igual, envuelta en `lg:hidden`; el desktop va en
  `hidden lg:block`. Interface amplía `direccion` + `mapaUrl`.
- `src/lib/config-local.ts`: **datos reales** (confirmados por Erik 23/12): dirección (Av. Olivares,
  Barrio Mi Valle Golf, Villa Parque Santa Ana, Córdoba), WhatsApp **5493513881552** (reemplaza el de
  muestra en todas las públicas), teléfono display 351 388-1552, `mapaUrl`.
- `src/app/page.tsx`: pasa `direccion` + `mapaUrl`.

## Decisiones

- **Fotos:** no se usa foto IA/stock (choca con la identidad del proyecto y no es la comida real del
  local). Van **placeholders grises** que marcan dónde va cada foto; swap cuando Gabi las tenga.
- **Mapa:** iframe `output=embed` (no requiere API key). El link corto `maps.app.goo.gl/...` va en
  "Cómo llegar". En Chrome el mapa encontró el local real (Verde Oliva, 4.6★).
- **Móvil intacta:** el JSX móvil no se tocó, solo se envolvió en `lg:hidden`.

## QA

- `npx tsc --noEmit`: sin errores en mis áreas. `npm run lint`: limpio. `next build`: **0 | 0**.
- **Verificado en Chrome** (viewport desktop): hero, 3 columnas, vistazo al menú, mapa real embebido,
  pagos y footer, con datos reales. La móvil no cambia (progressive enhancement desde `lg`).

## Pendiente (falta el dato)

- **Fotos reales** de la comida (hero + rubros) — las trae Gabi.
- **Instagram/Facebook** del local (irían al footer) — no confirmado.
- Footer NAP en el resto de las páginas (`/menu`) — follow-up.
- Indexar este doc + el de benchmark en los índices (se coordina, varios editan).
