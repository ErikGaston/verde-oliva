# VO-22 — Configuración del local

**Última revisión:** 2026-12-29 · Sesión [8d8703]

## Proceso: /feature compacto

Corrido en **compacto**: scope acotado (un form de fila única), el orquestador codea inline sin
spawnear subagentes, manteniendo Gate 1 + QA. **Sin mockup** (primer ticket del admin sin uno): se
diseñó siguiendo los patrones admin ya establecidos (form estilo zonas/usuarios).

## Alcance

- **Sí:** pantalla `/admin/configuracion` — form para editar lo que hoy vive hardcodeado en
  `src/lib/config-local.ts`: **nombre** del local, **WhatsApp destino** del pedido, **dirección/zona**,
  **mínimo de pedido** global (solo-envío) y toggle **"cerrado hoy"**.
- **No (todavía):** persistencia real (queda en **stub** hasta VO-1), **horarios estructurados** (eso
  es VO-23, hoy el horario sigue siendo texto en `config-local.ts`), multi-local.

## Por qué ahora

Es la última pantalla claramente útil que se puede hacer sin la base, y **destraba dos tickets**:
VO-16 (envío por WhatsApp necesita el número destino) y VO-23 (aviso de "cerrado"). No es relleno.

## Gate 1 — ✅ aprobado por Erik (2026-12-22)

"Aprobar" sobre el plan de la pantalla compacta (form de fila única, validación Zod con test,
persistencia en stub hasta VO-1).

## Diseño

Sin mockup. Layout que ocupa el ancho del POS (1366×768): dos tarjetas lado a lado ("Datos del local"
y "Pedidos y contacto"), tarjeta de "Cerrado hoy" con switch táctil, y barra de guardar al pie.
Tokens de `globals.css` (olive/surface/line/muted/cream/terra), sin agregar ninguno.

## Desarrollo

Todo en `src/app/admin/(panel)/configuracion/**` (ruta nueva, no cruza el carril `pedidos/**` del peer):
- `page.tsx` — Server Component: header + `<PanelConfiguracion>` con valores de muestra.
- `_components/panel-configuracion.tsx` — Client Component: form con `useActionState(guardarConfig)`,
  switch "cerrado hoy" controlado por estado + input hidden, errores por campo.
- `acciones.ts` — `'use server'` stub `guardarConfig`: valida con `configLocalInputSchema`, convierte
  el mínimo con `pesosACentavos`, normaliza el WhatsApp a dígitos, devuelve `pendiente`.
- `_datos-muestra.ts` — `CONFIG_MUESTRA` derivada del placeholder `config-local.ts`.

**Dominio nuevo:** `src/lib/validaciones/config.ts` (`configLocalInputSchema`) + `config.test.ts`
(6 casos: válido, nombre/dirección vacíos, WhatsApp inválido, mínimo negativo/no entero, default de
`cerradoHoy`). Reutiliza `pesosACentavos` de `dinero.ts`.

## Pendiente de coordinación

El rail del admin (`_components/rail-admin.tsx`, de la sesión [5b6865]) **no** tiene el link a
`/admin/configuracion`. Pedido al peer que lo agregue (ítem solo-admin, como "Usuarios"). Hasta
entonces la ruta existe pero no hay botón que lleve a ella.

## QA

- `npx tsc --noEmit`: sin errores en `configuracion`/`validaciones/config`.
- `npm run lint`: limpio.
- `npm test`: 73 pasan (incluye los 6 nuevos de `config`).
- `next build`: **Errors 0 | Warnings 0**.
- **Pendiente de VO-1:** persistencia real y QA funcional (requiere sesión + base).

## Gate 2 — publicar

Commit + push a `development` (directiva de Erik de no frenar; persistencia pend. VO-1).

## Actualización 2026-12-29 — con datos reales

> Reemplaza lo que arriba figura como pendiente de VO-1.

Commit `09e0409`. Tabla `configuracion` de fila única (migración `0008_configuracion`), solo `admin`. La
landing, el menú, el WhatsApp y los tickets usan lo guardado; si nunca se guardó, valen los valores iniciales
(la landing también los usa si la base no responde). "Cerrado hoy" guarda la jornada, así que se apaga solo.
