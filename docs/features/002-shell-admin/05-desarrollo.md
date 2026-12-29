# 002 — Shell del admin + Inicio · Desarrollo (VO-4)

> **Última revisión:** 2026-12-29 · Sesión `[5b6865]` · Gate 1 aprobado (codear + placeholders).

## Qué se hizo

| Archivo | Cambio |
|---|---|
| `src/app/admin/(panel)/layout.tsx` | **Nuevo**: shell del admin autenticado (rail + área principal). Route group `(panel)` para que el login quede fuera y no herede el shell. `auth()` para el usuario. |
| `src/app/admin/(panel)/_components/rail-admin.tsx` | **Nuevo** (Client): navegación con `usePathname` (resalta el ítem activo por prefijo más largo), chip de usuario + **Salir**. |
| `src/app/admin/(panel)/actions.ts` | **Nuevo**: Server Action `cerrarSesion` (`signOut`). |
| `src/app/admin/(panel)/page.tsx` | **Nuevo**: Inicio (`/admin`) — saludo + fecha (zona Córdoba), 3 stats, 4 accesos, tabla de últimos pedidos. Reutiliza `src/lib/dinero.ts` (`precioCorto`) y `ZONA_LOCAL` de `src/lib/fechas.ts`. |
| `src/app/admin/(panel)/_datos-muestra.ts` | **Nuevo**: datos de muestra tipados contra el schema real (`estadoPedido`). |
| `src/app/admin/(panel)/_components/en-construccion.tsx` | **Nuevo**: placeholder reutilizable. |
| `src/app/admin/(panel)/{pedidos,pedidos/nuevo,productos,zonas,reportes}/page.tsx` | **Nuevos**: placeholders ("En construcción · VO-N") para que el rail navegue. |
| `src/app/globals.css` | Tokens nuevos: `--color-amber`, `--color-canvas` (sin hex sueltos en componentes). |

## Decisiones / desvíos

1. **Route group `(panel)`**: el plan hablaba de poner el shell en `admin/layout.tsx`, pero eso
   envolvía también al login. Se usó un route group `(panel)/` (no cambia la URL) para el admin
   autenticado; el login queda en `admin/login/` sin shell. Se **borraron** `admin/layout.tsx` y
   `admin/page.tsx` (el placeholder viejo) y su contenido se movió a `(panel)/`.
2. **Índice de git compartido**: las deleciones staged de esos 2 archivos fueron barridas por un
   commit de la otra sesión (`f7ee804`) — sin daño, el borrado era intencional. Se acordó con [6ecea9]
   serializar commits (`git commit -- <rutas>` + avisar antes de commitear).
3. **Reutilización (no reinventar)**: plata con `src/lib/dinero.ts`, zona horaria con `ZONA_LOCAL` de
   `src/lib/fechas.ts` (ambos de la sesión [6ecea9]).
4. **Placeholders** (aprobado en Gate 1): rutas del rail aún no construidas muestran "En construcción ·
   VO-N"; cada ticket reemplaza su placeholder.

## Validación (sin DB)
```
npx tsc --noEmit   → OK (tras el build; el validador de .next se regenera)
npm run lint       → 0 problemas
npm run build      → OK · /admin y subrutas como ƒ (dinámicas), Proxy activo
```
Render verificado en navegador (`next dev` con `AUTH_SECRET` temporal).

## Pendiente (diferido)
- Stats y "últimos pedidos" con **datos reales**: VO-1 (base) + VO-9 (pedidos).
- Toggle "Local abierto/cerrado": es de muestra; el real es VO-22/VO-23.

## Actualización 2026-12-29 — con datos reales

> Reemplaza lo que arriba figura como pendiente de VO-1.

El Inicio lee la base (`resumenDelDia`, commit `81e83af`): pedidos del día, en curso y últimos pedidos.
El total vendido lo ve solo `admin` (D2). El cartel abierto/cerrado sale de Configuración. No queda nada en
muestra.
