# PRIORIDAD — Verde Oliva

> **Última revisión:** 2026-12-18

La **lista única** de qué se hace y en qué orden (regla `.claude/rules/04-prioridad.md`). No hay otra.
Se lee al empezar una sesión de trabajo y se actualiza antes de terminar.

El alcance está partido en **tickets `VO-N`**, agrupados en **fases ordenadas por dependencia** (no son
sprints con calendario: Verde Oliva compite por tiempo con otros frentes de Erik, así que no se fijan
fechas; el orden lo manda la dependencia, no el almanaque). Cada pantalla se construye con **`/feature`**
y deja su carpeta en `docs/features/NNN-slug/`.

**Leyenda de estado:** ⬜ Pendiente · 🟡 En curso · ✅ Hecho · ⛔ Bloqueado.
**Esfuerzo:** estimación honesta de tiempo de desarrollo (no incluye los gates de aprobación).

---

## Fase 0 — Base (destraba todo lo demás)

| Ticket | Qué | Esf. | Dep. | Estado |
|---|---|---|---|---|
| **VO-1** | Entorno ejecutable: `.env` (`DATABASE_URL`, `AUTH_SECRET`), Postgres de dev (Neon/Railway), aplicar migración. *(El `.env` lo crea Erik; no se abre.)* | 1-2 h | scaffold ✅ | ⬜ |
| **VO-2** | Seed: usuario admin (hash) + catálogo mínimo de prueba. | 1 h | VO-1 | ⬜ |
| **VO-3** | Login del admin (pantalla + flujo Auth.js) y layout protegido de `/admin`. | 3-4 h | VO-2 | ⬜ |
| **VO-4** | Shell del admin: navegación táctil 1366×768, layout base, tokens de UI (skill `ui-ux`). | ~0.5 día | VO-3 | ⬜ |

## Fase 1 — Admin núcleo (reemplaza el sistema viejo → métrica 1)

| Ticket | Qué | Esf. | Dep. | Estado |
|---|---|---|---|---|
| **VO-5** | Productos: listado + ABM (alta/edición/baja, disponibilidad). | ~1 día | VO-4 | ⬜ |
| **VO-6** | Productos: aumento de precio por rubro. | 2-3 h | VO-5 | ⬜ |
| **VO-7** | Zonas de envío: ABM (nombre + costo). | 2-3 h | VO-4 | ⬜ |
| **VO-8** | Pedidos — alta: carga (productos, cantidades, entrega+zona, datos, notas); **total calculado en el servidor** (lógica pura con test). | 1.5-2 días | VO-5, VO-7 | ⬜ |
| **VO-9** | Pedidos — lista + búsqueda/filtro (fecha, estado, origen) + detalle. | ~1 día | VO-8 | ⬜ |
| **VO-10** | Pedidos — editar + cambiar estado (`en_preparacion→listo→entregado`) + cancelar. | ~1 día | VO-9 | ⬜ |
| **VO-11** | Tickets: armado de las 2 copias (comanda + comprobante) + impresión desde el dashboard. **Incluye resolver el *cómo* técnico** (riesgo N1). | 1-2 días | VO-8 | ⬜ |
| **VO-12** | Reportes: listado por rango de fechas + total vendido (zona Córdoba). | 0.5-1 día | VO-9 | ⬜ |
| **VO-13** | Usuarios: ABM del staff (rol `admin`/`operador`). *(Puede ir más tarde; el seed cubre el arranque.)* | ~0.5 día | VO-4 | ⬜ |

## Fase 2 — Cara pública (el diferencial)

| Ticket | Qué | Esf. | Dep. | Estado |
|---|---|---|---|---|
| **VO-14** | Catálogo/menú público: lee productos reales, por rubro, mobile-first. | ~1 día | VO-5 | ⬜ |
| **VO-15** | Armado del pedido: carrito en el cliente, total, envío/retira + zona, datos, hora. | ~1.5 días | VO-14, VO-7 | ⬜ |
| **VO-16** | Envío por WhatsApp: deep link `wa.me`, armado y **sanitizado** del mensaje. | ~0.5 día | VO-15 | ⬜ |
| **VO-17** | Landing: presentación, contacto, cómo pedir. | ~0.5 día | — | ⬜ |

## Fase 3 — Puesta en marcha

| Ticket | Qué | Esf. | Dep. | Estado |
|---|---|---|---|---|
| **VO-18** | Deploy en Railway (app + Postgres, usage limit, migraciones en release). *(Producción: solo con pedido explícito de Erik.)* | ~0.5 día | Fase 1 mín. | ⬜ |
| **VO-19** | Instalar la tickeadora en el POS + smoke test de impresión real. *(Hardware; con Gabi.)* | — | VO-11, VO-18 | ⬜ |
| **VO-20** | Carga del catálogo real + **corte del sistema viejo** (métrica 1). | — | todo lo anterior | ⬜ |

---

## Camino crítico (lo que recomiendo seguir)

`VO-1 → VO-2 → VO-3 → VO-4 → VO-5 → VO-7 → VO-8 → VO-9 → VO-10 → VO-11`.
Con eso el local ya puede **tomar, gestionar e imprimir pedidos** desde el POS, que es lo que reemplaza
al sistema viejo. Reportes (VO-12) y la cara pública (Fase 2) vienen después. VO-6 y VO-13 se pueden
intercalar cuando convenga; no bloquean el núcleo.

## Fuente de cada ticket

Todos salen de la documentación ya escrita: alcance en `docs/producto/alcance-mvp.md`, pantallas en
`docs/producto/mapa-de-pantallas.md`, detalle en `docs/producto/funcionalidades.md` y
`docs/producto/flujos.md`, datos en `docs/tecnico/modelo-de-datos.md`, decisiones en
`docs/decisiones/README.md`, riesgos en `docs/tecnico/deuda-tecnica-y-riesgos.md`.

## ✅ Hecho

- **2026-12-18** — **Mockups de las 14 pantallas del MVP** (diseño final, tipografía Bricolage
  Grotesque + Space Grotesk, acento oliva). Referencia visual para la fase UX de cada `/feature`.
  En `docs/benchmark/mockups/diseno-final/` (14 html + `index.html` navegable) e imágenes en
  `capturas/pantallas/`. Las 5 direcciones descartadas en `exploracion/`. Commit `84a4115`.
- *(la app está scaffoldeada — ver `CLAUDE.md` — pero sin pantallas reales todavía)*

## Registro de cambios de prioridad

- **2026-12-18** — Se crea `PRIORIDAD.md` con el backlog inicial del MVP (VO-1 … VO-20), orden
  admin-primero, a partir de la documentación de `docs/`.
- **2026-12-18** — Terminados los mockups del diseño final de las 14 pantallas (ver ✅ Hecho).
  Quedan como referencia visual para la fase UX de los tickets de desarrollo.
