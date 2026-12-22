# VO-7 — Zonas de envío (ABM)

**Última revisión:** 2026-12-22 · Sesión [8d8703]

## Proceso: /feature compacto

Erik aprobó correr esto en **compacto** (22/12): se saltea benchmark/PRD/UX formales porque el
**mockup A9 ya está aprobado** (`docs/benchmark/mockups/diseno-final/admin-zonas.html`), se codea
directo siguiendo las skills `nextjs-react` + `ui-ux`, y se mantienen **Gate 1 + QA**. Decidido así
para gastar una fracción de los tokens que costaría orquestar 6 subagentes para un ABM de 2 campos.

## Alcance

- **Sí:** pantalla `/admin/zonas` dentro del shell `(panel)/` — listado de zonas (nombre + costo de
  envío + acciones) y formulario de alta/edición. Validación real con `src/lib/validaciones/zona.ts`.
- **No (todavía):** persistencia. Sin DB (VO-1), la Server Action **valida** pero no guarda; devuelve
  un estado `pendiente` que la UI avisa con claridad. La baja muestra el mismo aviso. El enganche real
  (insert/update/delete + `auth()` + `revalidatePath`) es post VO-1.

## Diseño

Mockup aprobado **A9** (`admin-zonas.html`): dos columnas `[1fr_380px]` — listado a la izquierda,
form a la derecha. Tokens de `globals.css` (olive/cream/line/surface/terra), tipografías del sistema.
Nada rediseñado.

## Gate 1 — ✅ aprobado por Erik (2026-12-22)

"si dale mejoralo asi" — correr compacto sobre el mockup A9.

## Desarrollo

Todo en `src/app/admin/(panel)/zonas/**` (carril propio, acordado con [5b6865]):
- `page.tsx` — Server Component: header + `<PanelZonas>` con datos de muestra.
- `_components/panel-zonas.tsx` — Client Component: listado + form (`useActionState`), editar (repuebla
  el form), baja (aviso stub).
- `acciones.ts` — `guardarZona` (stub `'use server'`): valida con `zonaInputSchema`, devuelve `pendiente`.
- `_datos-muestra.ts` — `ZONAS_MUESTRA` (precios del mockup A9).

Reutiliza `src/lib/dinero.ts` (`precioCorto`, `pesosACentavos`) y `src/lib/validaciones/zona.ts`.
No toca `rail-admin.tsx` (el link a /admin/zonas ya existía de VO-4), `layout.tsx` ni `globals.css`.

## QA

- `npx tsc --noEmit`: sin errores en `zonas`.
- `npm run lint`: limpio.
- `next build`: **Errors 0 | Warnings 0**.
- **Pendiente de VO-1:** QA funcional (entrar al admin requiere sesión Auth.js → DB + seed) y la
  persistencia real del ABM.

## Gate 2 — publicar

Commit + push a `development` (directiva de Erik de no frenar; render funcional queda pend. VO-1).
