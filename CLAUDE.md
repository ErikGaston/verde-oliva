# Verde Oliva — guía del proyecto

Sistema **web de gestión** para una **rotisería / local de comida rápida** (lomitos, pizzas, empanadas,
etc.). Una sola app Next.js con **dos caras**:

- **Pública (sin login):** landing + catálogo/menú. El cliente arma su pedido y lo **envía por
  WhatsApp** (deep link tipo Pedix): la web arma el mensaje y abre WhatsApp. **La web NO guarda el
  pedido** ni cobra online — el pago es al recibir.
- **Admin (protegida con login):** ABMC de productos y pedidos, consulta por fecha, reportes. El
  operador carga en el sistema los pedidos que llegan (por WhatsApp o en el mostrador). Es lo que
  hacía el sistema viejo de escritorio, llevado a la web.

Es una **herramienta interna de un solo local**: **no es SaaS y no es multi-tenant**. Idioma de todo
el producto: **español rioplatense**. Zona horaria: `America/Argentina/Cordoba`.

> **Precedencia:** para los archivos de `verde-oliva/`, esta guía y sus reglas (`.claude/rules/`)
> **prevalecen** sobre el `CLAUDE.md` del espacio de trabajo padre (`../CLAUDE.md`) en lo que toca a
> este proyecto.

El dueño del local (CEO) es **Gabi**, hermano de Erik. Erik maneja la parte técnica.

> **Estado al 29/12/2026:** app **construida y en producción**. Todas las pantallas (admin y cara
> pública) leen y guardan **datos reales** — no queda nada en stub ni con datos de muestra. Desplegada
> en **`somosverdeoliva.com.ar`** (Railway: landing + menú desde la base, admin funcional con login).
> Fases 0, 1, 1.b (ampliación), 1.c (RRHH) y 2 (pública) **cerradas** (VO-1…VO-33). El detalle y "qué
> sigue" están en `PRIORIDAD.md` → leer el bloque **"▶ Empezá por acá"**, que es la única fuente del
> próximo paso. **Lo que falta no es código:** verlo en un celular y en la POS reales (VO-33), publicar
> el trabajo del 29/12 en `production` (solo con pedido de Erik; en ese deploy corre la migración
> `0008_configuracion`), fijar el usage limit de Railway (VO-18), instalar la tickeadora (VO-19) y
> cortar el sistema viejo (VO-20); más **cargar datos reales desde el admin** (zonas, mínimo de pedido,
> horarios, empleados). Base de dev: Neon `verde-oliva-dev` (al traer `development`, correr
> `npm run db:migrate`).

---

## El legacy es referencia de dominio, NO el stack nuevo

En `VerdeOliva/` está el **sistema viejo**: app de **escritorio WinForms C# + SQL Server** (~2020),
multicapa (Presentación / Controller / AccesoADatos / Entidad), con stored procedures y reportes
`.rdlc`. **Sirve para entender qué hace el negocio, no cómo se construye el nuevo.** El schema SQL
viejo es punto de partida del modelo de datos; se rehace en Postgres + Drizzle, no se copia.

Entidades heredadas a reimplementar: **Producto**, **Pedido** + **DetallePedido**, **Usuario**.

## Stack (decidido 17/12/2026)

Next.js **App Router** + React + **TypeScript** (estricto) · **Tailwind CSS** · **Drizzle ORM** ·
**PostgreSQL** · **Auth.js** (login del admin) · deploy en **Railway** (app Next + Postgres en el
mismo proyecto, plan Hobby con **usage limit ~USD 15-20** como tope de gasto).

- El **backend es la propia capa de Next** (Route Handlers + Server Actions). **No hay** un backend
  Node/Nest separado.
- Por qué este stack (y por qué no un backend aparte ni Supabase), con los números de pricing: ver
  `docs/` (decisiones) cuando esté, o la conversación del 17/12/2026.
- Código: la app Next vive en la **raíz del repo**; el legacy queda en `VerdeOliva/` (ignorado).
  Ramas: **`development`** (trabajo) y **`production`** (producción); **no hay `main`**. Railway está
  **conectado a `production` con auto-deploy** (23/12/2026): lo que llega a esa rama se despliega.

## Operación — dónde corre

- **El admin corre en una terminal POS del local**: **VYSE S600 All-in-One, doble pantalla táctil**
  (operador 15.6" + cliente 11.6"), Intel i5-2520M, 8 GB RAM, 256 GB, Windows 10, resolución
  **1366×768**. La compró Gabi (dato del 17/12/2026). Consecuencias de diseño:
  - El admin es **táctil**, no mouse-first: targets grandes, nada que dependa de hover.
  - Diseñar el admin para **1366×768** (pantalla chica y de baja resolución), no para un monitor grande.
  - El **i5-2520M es viejo** (2ª gen, 2011): mantener el front liviano, no asumir una máquina potente.
  - La **segunda pantalla (11.6", de cara al cliente)** es una oportunidad: mostrarle al cliente del
    mostrador su pedido y el total. Queda como idea para una fase posterior, no para el MVP.
- **Los pedidos del sistema los carga el operador** desde el POS: los que llegan **por WhatsApp**
  (armados desde la web o enviados directo) y los del **mostrador**. La web pública **no escribe
  pedidos** en la base. De ahí el campo `origen` del pedido (ver skill `datos-drizzle`).

## Fuente de verdad

| Qué | Dónde |
|---|---|
| Qué se hace y en qué orden (leer al empezar, actualizar al terminar) | `PRIORIDAD.md` → bloque "▶ Empezá por acá" |
| Documentación del producto, verificada contra el código | `docs/` — empezar por `docs/README.md` |
| Referencia del dominio (sistema viejo) | `VerdeOliva/` (solo lectura, no se toca) |

**Si un doc contradice al código, manda el código.** Un dato que no esté: **«falta el dato»** — no se
completa de memoria.

## Configuración de Claude (`.claude/`)

Este proyecto usa **solo Claude Code**.

> **Para que esta config se cargue completa, abrí Claude Code desde `verde-oliva/`** (p. ej. `cd
> verde-oliva`), no desde `Proyectos/`. Las sesiones toman settings y subagentes del directorio donde
> arrancan; si abrís en `Proyectos/`, este `CLAUDE.md`, las skills y las reglas se cargan recién
> cuando se toca un archivo de `verde-oliva/`, y `settings.local.json` y los agentes de acá **no
> aplican**. (`/add-dir verde-oliva` también los habilita, en versiones recientes de Claude Code.)

- **`.claude/rules/`** — reglas de trabajo. Índice en `.claude/rules/00-index.md`.
- **`.claude/skills/`** — conocimiento por tema (tabla abajo).
- **`.claude/agents/`** — equipo por fase de `/feature`.

### Construir una funcionalidad: `/feature <descripción>`

Proceso de punta a punta (skill `feature`): encuadre → PRD → diseño UX/UI con prototipo → plan
técnico → **Gate 1: Erik aprueba** → desarrollo → code review → QA → documentación →
**Gate 2: Erik aprueba publicar**. Cada feature deja su carpeta en `docs/features/NNN-slug/`. La
sesión principal orquesta; los subagentes no pueden lanzar otros.

## Skills del proyecto (`.claude/skills/`)

| Skill | Usarla cuando… |
|---|---|
| `nextjs-react` | se toca código de la app: rutas (públicas y admin), componentes, data fetching, rendimiento |
| `datos-drizzle` | schema, migraciones de Drizzle, consultas a Postgres, modelo de datos |
| `ui-ux` | se diseña o modifica UI: landing, catálogo, flujo de pedido, panel admin (táctil en la POS) |
| `benchmark` | **`/benchmark`** — revisar cómo lo resuelven otras apps de pedido/delivery antes de diseñar la cara pública o un flujo del admin |
| `feature` | **`/feature`** — construir una funcionalidad de punta a punta (ver arriba) |
| `integracion` | **`/integracion`** — integrar y entregar cualquier cambio con el paso a paso correcto (validar → autorevisión → commit → push → verificar) |

**`/feature` es el orquestador principal**: dentro llama a `benchmark` (referencias) y carga las
skills de conocimiento que sí usamos (`ui-ux`, `nextjs-react`, `datos-drizzle`) en cada fase, y cierra
con `/integracion` para la entrega. Para un cambio chico que no amerita el ciclo completo, se usa
`/integracion` directo (también carga esas mismas skills). Todas las skills son propias del proyecto:
no hay packs genéricos.

## Reglas de trabajo (en una línea)

Viven en `.claude/rules/`:

1. **Fuentes:** `docs/` es la verdad y se actualiza antes de terminar; datos de terceros con fecha.
2. **Código:** convenciones del repo, cargar la skill del tema y validar con `tsc` + `lint` + `build`.
3. **Seguridad y producción:** producción (Railway/Postgres) no se toca sin pedido; `.env` no se abre;
   datos de clientes finales (nombre, dirección, teléfono) son datos personales.
4. **Prioridad:** `PRIORIDAD.md` es la lista única; se lee al empezar y se actualiza al terminar.

## De cara al cliente (parte pública)

Aunque es interna, la parte pública la ve un cliente real: **precios, disponibilidad y tiempos que se
muestran tienen que ser los reales**. Nada de prometer lo que el local no cumple.

---

**Última revisión:** 2026-12-29
