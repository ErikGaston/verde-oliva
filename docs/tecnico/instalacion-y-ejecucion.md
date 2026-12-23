# Instalación y ejecución

> **Última revisión:** 2026-12-23

Cómo levantar el **sistema nuevo** (Next.js) en desarrollo y desplegarlo en Railway.

> **Estado (23/12/2026):** la app está scaffoldeada y con **mucha UI ya construida** (admin y pública,
> con datos de muestra) + el dominio y las validaciones con tests. El schema tiene **8 migraciones
> (0000→0007)**. **Falta para correrla (VO-1):** crear `.env` (`DATABASE_URL`, `AUTH_SECRET`), aplicar
> las migraciones y sembrar el usuario admin. Recién ahí las pantallas 🟡 se enganchan a datos reales.

## Requisitos

| Requisito | Nota |
|-----------|------|
| Node.js | LTS reciente (20+). |
| Gestor de paquetes | **pnpm** (preferido en este entorno); también sirve npm. |
| PostgreSQL | En desarrollo: instancia local o una base de Railway. |
| Cuenta Railway | Para el deploy (app + Postgres). |
| Impresora térmica (POS) | Para imprimir los tickets desde el dashboard: **instalar la tickeadora** en el POS Windows. |

Al ser web, el desarrollo funciona en Windows/Mac/Linux (el legacy estaba atado a Windows).

## Variables de entorno

Van en **`.env`** (no `.env.local`), en la raíz del proyecto. **Por qué `.env` y no `.env.local`:**
Next lee ambos, pero **`drizzle-kit` (migrate) y el seed (`scripts/seed.ts`, que hace
`process.loadEnvFile('.env')`) leen solo `.env`**. Si las variables quedan en `.env.local`, la app
las ve pero `db:migrate`/`db:seed` fallan sin razón aparente. `.env*` está en `.gitignore`. **No se
abren estos archivos ni se copian sus valores** (regla de seguridad); se citan solo por nombre.

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL (Drizzle + runtime). |
| `AUTH_SECRET` | Secreto de Auth.js (generar con `npx auth secret` u `openssl rand -base64 33`). |
| `SEED_ADMIN_EMAIL` | Email del usuario admin que crea el seed. |
| `SEED_ADMIN_PASSWORD` | Password del admin (el seed lo hashea con bcrypt; no se guarda en texto plano). |
| `SEED_ADMIN_NOMBRE` | Opcional; nombre del admin (default "Administrador"). |

> Nada sensible va con prefijo `NEXT_PUBLIC_` (eso llega al cliente). Secretos y connection string
> viven solo en el servidor.

## Arranque desde cero (VO-1)

Con el `.env` cargado (ver arriba) y un Postgres **12+** accesible:

```bash
npm install          # dependencias

npm run db:migrate   # aplica las 8 migraciones 0000→0007 en secuencia
npm run db:seed      # crea el usuario admin (bcrypt; idempotente: si el email ya existe, no duplica)

npm run dev          # http://localhost:3000
```

Scripts equivalentes en `package.json`: `db:generate` (= `drizzle-kit generate`, genera migraciones
desde `schema.ts`, **no** toca la base), `db:migrate` (= `drizzle-kit migrate`, las aplica),
`db:seed` (= `tsx scripts/seed.ts`).

> El seed de hoy crea **solo el usuario admin** (alcanza para entrar). El catálogo de productos se
> carga desde el admin una vez viva la persistencia, o extendiendo `scripts/seed.ts`.

### Qué deja la migración (verificación)

- **10 tablas**: `adicionales`, `detalle_adicionales`, `detalles_pedido`, `empleados`, `fichajes`,
  `pedidos`, `productos`, `rubros`, `usuarios`, `zonas_envio`.
- `productos` **ya no tiene** la columna `categoria` (la reemplazó `rubro_id` + `posicion`; la 0006
  la dropea — seguro porque la base arranca vacía).
- La cadena 0000→0007 **aplica limpia sobre una base vacía**: enums sin duplicar, tablas creadas antes
  de referenciarse, journal ordenado. La 0002 usa `ALTER TYPE ... ADD VALUE`, que necesita **PG 12+**
  (Neon/Railway corren 15/16).
- Verificación funcional: entrar a `/admin/login` con el email/password del seed.

### Validar antes de dar algo por terminado (regla del proyecto)

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Si algo falla, se reporta con el output.

## Ramas y flujo de deploy

Decidido por Erik (17/12/2026). El código vive en **GitHub** (`github.com/ErikGaston/verde-oliva`):

| Rama | Rol |
|---|---|
| **`development`** | Integración / trabajo. Acá se mergea lo que se va haciendo. |
| **`production`** | **Producción.** Mergear `development → production` **dispara el deploy completo** en Railway. |

> Erik se refiere a esta rama como "master"; en GitHub quedó nombrada **`production`** (del rename de
> `main`). El nombre real de la rama de producción es **`production`**.

```mermaid
flowchart LR
    Feat["rama de trabajo"] --> Dev["development<br/>(integración)"]
    Dev -->|merge| Prod["production<br/>(producción)"]
    Prod -->|deploy automático| Railway["Railway<br/>(app + Postgres)"]
```

> **Riesgo operativo:** un merge a `production` **publica**. No se mergea a `production` sin la
> intención de desplegar.
>
> **Estado (17/12/2026):** el remoto ya tiene las ramas **`production`** (producción, en el commit
> inicial) y **`development`** (integración). Railway todavía **no está conectado** al repo: falta
> conectarlo a `production` para que el merge dispare el deploy. Hasta entonces, el deploy es manual.

## Deploy en Railway

Objetivo: app Next + PostgreSQL en **un mismo proyecto** Railway, dentro del plan Hobby.

1. Crear el proyecto en Railway y agregar un servicio **PostgreSQL** (expone su `DATABASE_URL`).
2. Conectar el repo (`github.com/ErikGaston/verde-oliva`) como servicio de app. Railway detecta Next
   y construye (`pnpm build` / `pnpm start`).
3. Cargar las variables de entorno en el servicio de app (`DATABASE_URL` del Postgres del proyecto,
   `AUTH_SECRET`, etc.).
4. Aplicar las migraciones de Drizzle contra la base de Railway (paso de release o manual).
5. **Configurar el usage limit (~USD 15–20).** Railway no limita el gasto solo; es un requisito del
   proyecto, no opcional.

> **Producción no se toca sin pedido explícito de Erik** (regla `.claude/rules/03`): nada de deploy,
> cambios de variables ni SQL contra la base de producción por iniciativa propia. Las migraciones se
> **escriben**, no se aplican a producción sin pedido.
>
> **Deploy por push:** una vez conectado Railway a `production`, **mergear a `production` despliega**.
> Por eso los merges a `production` se hacen solo con pedido explícito de Erik. El trabajo diario va a
> `development`.

## Problemas frecuentes (esperables)

| Síntoma | Causa probable |
|---------|----------------|
| La app no conecta a la base | `DATABASE_URL` mal cargada o base de Railway no accesible. |
| `db:migrate` o `db:seed` fallan con `DATABASE_URL` vacía | Las variables quedaron en `.env.local`; migrate y seed leen solo `.env`. Moverlas a `.env`. |
| Login falla siempre | Falta `AUTH_SECRET`, o el usuario seed quedó sin hash válido. |
| El schema no coincide | Migraciones de Drizzle sin aplicar tras cambiar `schema.ts`. |
| Fechas corridas un día | Se calculó con UTC (`toISOString()`) en vez de zona Córdoba. |
| Gasto inesperado en Railway | Falta el usage limit, o hay un servicio extra corriendo. |

## El legacy no se levanta para desarrollar

`VerdeOliva/` (C#/WinForms) es referencia de solo lectura. No se compila ni se corre para trabajar en
el nuevo. Si alguna vez se quiere ver funcionando, su guía está en su propio `README.md` (requiere
Visual Studio, .NET 4.6, SQL Server y ajustar la connection string).
