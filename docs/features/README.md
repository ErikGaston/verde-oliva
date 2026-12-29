# Features

> **Última revisión:** 2026-12-29

Acá vive la documentación de cada **funcionalidad** construida con el workflow **`/feature`** (skill
`feature` del proyecto). **Una carpeta por feature**, nombrada `NNN-slug/` (número correlativo +
slug en kebab-case). Ejemplo: `001-catalogo-publico/`, `002-alta-de-pedido-admin/`.

## Índice

| # | Feature | Ticket | Estado |
|---|---|---|---|
| [001](001-login-admin/00-plan.md) | Login del admin | VO-3 | 🚀 publicada (23/12) |
| [002](002-shell-admin/00-plan.md) | Shell del admin + Inicio | VO-4 | 🧪 terminado con datos reales (29/12), en `development` |
| [003](003-productos-admin/00-plan.md) | Productos (ABM) del admin | VO-5 | 🧪 terminado con datos reales (28/12), en `development` |
| [004](004-aumento-rubro/00-plan.md) | Aumento de precio por rubro | VO-6 | 🧪 terminado con datos reales (28/12), en `development` |
| [005](005-zonas-envio/00-encuadre.md) | Zonas de envío (ABM) | VO-7 | 🧪 terminado con datos reales (28/12), en `development` · activar/desactivar desde la lista (29/12) |
| [006](006-usuarios-admin/00-plan.md) | Usuarios / staff del admin | VO-13 | 🧪 terminado con datos reales (28/12), en `development` |
| [007](007-reportes/00-encuadre.md) | Reportes de ventas | VO-12 | 🧪 terminado con datos reales (29/12), en `development`, con export a Excel |
| [008](008-tomar-pedido/00-plan.md) | Tomar pedido (admin) | VO-8 | 🧪 terminado con datos reales (28/12), en `development` |
| [009](009-pedidos-lista/00-plan.md) | Pedidos: lista + detalle | VO-9 | 🧪 terminado con datos reales (28/12), en `development` |
| [010](010-configuracion-local/00-encuadre.md) | Configuración del local | VO-22 | 🧪 terminado con datos reales (29/12), en `development` · migración 0008 |
| [011](011-horarios-cerrado/00-encuadre.md) | Horarios + aviso "cerrado" público | VO-23 | 🧪 terminado con datos reales (29/12), en `development` |
| [012](012-pedidos-estado-edicion/00-plan.md) | Pedidos: cambiar estado + editar | VO-10 | 🧪 terminado con datos reales (28/12), en `development` |
| [013](013-pedido-pago/00-encuadre.md) | Pedido: forma de pago + vuelto + ajuste | VO-24 | 🧪 terminado con datos reales (28/12), en `development` |
| [014](014-pedido-en-camino/00-encuadre.md) | Pedido: responsable + "en camino" + timestamps | VO-25 | 🧪 terminado con datos reales (28/12), en `development` |
| [016](016-reportes-ampliados/00-encuadre.md) | Reportes ampliados: % cancelados, horas pico, top productos, cortes rubro/origen/zona | VO-28 | 🧪 terminado con datos reales (29/12), en `development` |
| [018](018-libreta-clientes/00-encuadre.md) | Libreta de clientes: autocompletar nombre/dirección por teléfono al tomar el pedido | VO-26 | 🧪 terminado con datos reales (28/12), en `development` |
| [020](020-rubros-entidad/00-encuadre.md) | Rubros como entidad: ordenables + activo, ABM, `categoria`→`rubroId`, orden del menú | VO-21 | 🧪 terminado con datos reales (29/12), en `development` |
| [023](023-aviso-sonoro/00-encuadre.md) | Aviso sonoro de pedidos nuevos: toggle + bip Web Audio, persistido por POS | VO-32 | 🧪 terminado con datos reales (29/12), en `development` · falta oírlo en la POS |

> Estados: 🔍 investigando/plan · ✅ aprobada (Gate 1) · 🛠️ en desarrollo · 🧪 lista para publicar · 🚀 publicada.

## Qué contiene la carpeta de una feature

El workflow `/feature` va de punta a punta (encuadre → PRD → diseño UX/UI → plan técnico →
**Gate 1: Erik aprueba** → desarrollo → code review → QA → documentación → **Gate 2: Erik aprueba
publicar**) y deja su rastro en `docs/features/NNN-slug/`. Típicamente:

| Archivo | Qué es |
|---|---|
| `prd.md` | Qué problema resuelve, alcance, criterios de aceptación. |
| `diseno-ux.md` | Flujo y prototipo de UI. |
| `plan-tecnico.md` | Cómo se implementa (rutas, datos, componentes). |
| `qa.md` | Qué se probó y resultado. |

> La estructura exacta la define el workflow `/feature`; esta tabla es orientativa. Cada feature deja
> su carpeta propia para que quede el historial de por qué y cómo se construyó.

## Relación con el resto de `docs/`

- La documentación **estable** del producto (qué es, cómo funciona hoy) vive en
  [`producto/`](../producto/) y [`tecnico/`](../tecnico/).
- `features/` es el **historial de construcción**: una feature terminada actualiza los docs de
  `producto/` y `tecnico/` que correspondan, y deja su carpeta acá como registro.
