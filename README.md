# Verde Oliva

Sistema web de gestión para una rotisería. Una sola app Next.js con dos caras:

- **Pública** (sin login): landing + menú; el cliente arma el pedido y lo envía por WhatsApp.
- **Admin** (con login): carga y gestión de pedidos y productos, desde la terminal POS del local.

El contexto completo del proyecto está en [`CLAUDE.md`](./CLAUDE.md) y en `docs/`.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · Drizzle ORM · PostgreSQL · Auth.js.
Deploy en Railway. El legacy WinForms vive en `VerdeOliva/` como referencia de dominio (no se toca).

## Requisitos

- Node.js (ver versión en uso con `node -v`)
- Una base PostgreSQL (en dev: una gratuita de [Neon](https://neon.tech) o Railway)

## Puesta en marcha

```bash
npm install
```

Crear un archivo `.env` en la raíz (no se commitea) con:

```
# Conexión a PostgreSQL
DATABASE_URL=postgresql://usuario:password@host:5432/basededatos

# Secreto de Auth.js (login del admin). Generarlo con: npx auth secret
AUTH_SECRET=

# Usuario admin inicial (solo se usa al correr el seed, se puede borrar después)
SEED_ADMIN_EMAIL=
SEED_ADMIN_PASSWORD=
```

Aplicar el schema y sembrar el usuario admin:

```bash
npm run db:migrate   # aplica la migración a la base de DATABASE_URL
npm run db:seed      # crea el usuario admin con SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
```

> Si cambiás el schema (`src/lib/db/schema.ts`), regenerá la migración con `npm run db:generate`
> antes de `db:migrate`.

Levantar en desarrollo:

```bash
npm run dev        # http://localhost:3000
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build |
| `npm run lint` | ESLint |
| `npm run db:generate` | Genera una migración SQL desde el schema de Drizzle |
| `npm run db:migrate` | Aplica las migraciones a la base de `DATABASE_URL` |
| `npm run db:seed` | Crea el usuario admin inicial |

## Estructura

```
src/
  app/            # rutas (App Router): públicas y /admin
  lib/db/         # capa de datos: schema.ts (Drizzle) e index.ts (cliente)
drizzle/          # migraciones SQL generadas por drizzle-kit
docs/             # documentación del producto
VerdeOliva/       # legacy WinForms (solo referencia, no se toca)
```
