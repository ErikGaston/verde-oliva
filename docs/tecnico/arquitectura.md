# Arquitectura

> **Última revisión:** 2026-12-17

## Stack técnico (decidido 17/12/2026)

| Pieza | Tecnología | Notas |
|-------|------------|-------|
| Framework | **Next.js (App Router)** | React Server Components + Client Components |
| Lenguaje | **TypeScript (estricto, sin `any`)** | en todo el proyecto |
| UI / estilos | **React + Tailwind CSS** | tokens centralizados; mobile-first (público) y táctil (admin) |
| Backend | **Capa de Next**: Route Handlers + Server Actions | **No** hay backend Node/Nest separado |
| ORM | **Drizzle** | schema y migraciones en TypeScript |
| Base de datos | **PostgreSQL** (gestionado) | una sola base |
| Auth | **Auth.js** | login del admin; pocos usuarios |
| Hosting | **Railway** | app Next + Postgres en el mismo proyecto, plan Hobby, tope ~USD 15–20 |
| Pedido público | **Deep link a WhatsApp** (`wa.me`) | sin API de WhatsApp Business |

## Idea general

App web **monolítica**: un único proyecto Next sirve las **dos caras** y resuelve la lógica de
servidor (Server Actions para mutaciones del admin, Route Handlers para endpoints puntuales),
hablando con PostgreSQL vía Drizzle. No hay API separada ni microservicios: todo vive en un proyecto
Next en Railway, junto a su Postgres. Es deliberado por el **tope de costo** y por la escala (un solo
local).

La **cara pública** es liviana: muestra el catálogo (lee productos) y, al confirmar, **arma un mensaje
de WhatsApp** con el pedido y lo abre hacia el número del local. El pedido **sale del sistema por
WhatsApp**; la web no lo guarda.

```mermaid
flowchart TD
    Cliente["Cliente final<br/>(celular, sin login)"]
    Staff["Staff del local<br/>(POS táctil, con login)"]

    subgraph Next["App Next.js en Railway"]
        Pub["Rutas públicas<br/>landing + catálogo (lee productos)"]
        Adm["Rutas admin /admin/*<br/>(protegidas Auth.js)"]
        SA["Server Actions / dominio<br/>(alta de pedido, ABMC, cálculo de total)"]
        RH["Route Handlers<br/>(ticket, auth, endpoints)"]
        Auth["Auth.js (sesión)"]
        Drizzle["Drizzle ORM"]
    end
    DB[("PostgreSQL (Railway)")]
    WA(["WhatsApp del local<br/>(fuera del sistema)"])

    Cliente --> Pub
    Pub -->|lee catálogo| Drizzle
    Pub -->|arma el pedido| WA
    Staff --> Adm
    Adm --> Auth
    Adm --> SA
    Adm --> RH
    SA --> Drizzle
    RH --> Drizzle
    Auth --> Drizzle
    Drizzle --> DB
```

## Las dos caras y su control de acceso

Regla del proyecto (`.claude/rules/02-codigo.md`): **dos zonas, dos reglas de acceso**.

- **Públicas** (`/`, catálogo): **sin login**. Solo **leen** el catálogo y arman el mensaje de
  WhatsApp. No escriben en la base. Si en el futuro escribieran algo, se valida/sanitiza en el
  servidor.
- **Admin** (`/admin/...`): protegidas con Auth.js. Cada Route Handler y Server Action del admin
  **verifica la sesión en el servidor** — no alcanza con esconder el link. Dos roles con login:
  **`admin`** (administrador, acceso completo) y **`operador`** (toma pedidos e imprime tickets).

## Entorno de ejecución (dónde corre el admin)

El admin se usa en el local sobre una **terminal POS** (dato del 17/12/2026; la compró Gabi, dueño del
local):

- **VYSE S600 All-in-One, doble pantalla táctil** — operador 15.6" + cliente 11.6" —, Intel
  **i5-2520M**, 8 GB RAM, 256 GB, **Windows 10**, resolución **1366×768**.
- Fuente del hardware: publicación de MercadoLibre (tienda VYSE), consultada el 17/12/2026; precio ref.
  ~AR$ 1.218.277 (18% OFF sobre AR$ 1.500.000). *(Dato de tercero, con fecha; puede cambiar.)*

Consecuencias de diseño (del `CLAUDE.md` del proyecto):

- Admin **táctil**, no mouse-first: targets grandes, **nada que dependa de hover**.
- Diseñar para **1366×768** (pantalla chica, baja resolución), no para un monitor grande.
- **i5-2520M es viejo** (2ª gen, 2011): front liviano, no asumir máquina potente. Alcanza para un
  navegador/kiosco; no para cargas pesadas en el cliente.
- La **segunda pantalla (11.6", de cara al cliente)** puede mostrar el pedido y el total al cliente de
  mostrador. Idea para una **fase posterior**, no para el MVP.
- **Impresión de tickets:** salen **desde el dashboard** hacia la **impresora térmica (tickeadora)
  instalada en el POS** (Windows). Requisito de puesta en marcha: **instalar la tickeadora** en esa
  máquina. **Sin cajón de dinero por ahora** (no hay en el local); el diseño lo deja contemplado. Ver
  [deuda-tecnica-y-riesgos](deuda-tecnica-y-riesgos.md).

## Capas lógicas (equivalencia con el legacy)

El legacy era Presentación → Controller → AccesoADatos → Entidad. Equivalente conceptual:

| Responsabilidad | En el sistema nuevo |
|---|---|
| Presentación / UI | React (RSC + componentes cliente), Tailwind |
| Lógica de negocio | Server Actions + funciones de dominio en TS (puras, con test) |
| Acceso a datos | Drizzle (queries tipadas), schema en TS |
| Modelo / entidades | tipos TypeScript inferidos del schema Drizzle |
| Autenticación | Auth.js |

Diferencia clave: la lógica de negocio vive del lado del **servidor** (Server Actions / dominio),
separada de la UI; los cálculos puros (total del pedido, validaciones) van en funciones aparte **con
test**.

## Estructura de carpetas (propuesta)

> **Propuesta / a validar.** El andamiaje real lo define la sesión que scaffoldea el proyecto. Punto
> decidido por Erik (17/12/2026): **el código vive en este repo de GitHub** (ver "Despliegue" en
> [instalacion-y-ejecucion](instalacion-y-ejecucion.md)).

```
verde-oliva/
├── docs/                      # esta documentación
├── VerdeOliva/                # legacy (solo lectura, gitignored)
├── src/
│   ├── app/
│   │   ├── (public)/          # landing + catálogo (sin login)
│   │   ├── admin/             # panel protegido (Auth.js)
│   │   └── api/               # Route Handlers (ticket, auth, etc.)
│   ├── components/
│   ├── db/
│   │   ├── schema.ts          # tablas Drizzle
│   │   └── index.ts           # cliente Drizzle
│   ├── lib/
│   │   ├── whatsapp.ts        # armado del deep link del pedido
│   │   ├── ticket.ts          # armado de los tickets (comanda + cliente)
│   │   └── dinero.ts, fechas.ts  # helpers (centavos, zona Córdoba)
│   └── auth.ts                # configuración de Auth.js
├── drizzle/                   # migraciones generadas
├── drizzle.config.ts
└── package.json
```

## Decisiones y su porqué

- **Monolito Next (sin backend aparte).** Menos piezas que mantener y desplegar; encaja con el tope de
  costo y con que el autor es front-first (React).
- **Pedido público por WhatsApp (deep link).** Lo más simple posible (modelo tipo Pedix): nada de
  pasarela de pago ni API de WhatsApp. El local ya trabaja con WhatsApp.
- **Drizzle (no Prisma)** y **PostgreSQL gestionado en Railway**, misma plataforma que la app → una
  sola cosa que pagar y latencia baja.
- **Auth.js solo para el admin.** La cara pública no tiene cuentas de cliente.

## Puntos técnicos abiertos

Detalle en [deuda-tecnica-y-riesgos.md](deuda-tecnica-y-riesgos.md). En resumen:

1. **Impresión de tickets:** decidido — salen desde el dashboard a la **tickeadora instalada** en el
   POS. Falta el detalle de implementación (navegador con CSS 80 mm vs agente/puente local para
   impresión directa) e **instalar la impresora** en la máquina.
2. **Cajón de dinero:** sin cajón por ahora (no hay en el local); contemplado en el diseño para
   sumarlo a futuro.
3. **Carga del pedido de WhatsApp:** decidido — el operador lo transcribe en el admin (entra como
   `en_preparacion`). Ver [decisiones](../decisiones/README.md) (D10).
4. **Zona horaria**: `timestamptz` + `America/Argentina/Cordoba` explícito.
