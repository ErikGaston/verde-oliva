# Instalación y ejecución

> **Última revisión:** 2026-12-17

Cómo levantar el **sistema nuevo** (Next.js) en desarrollo y desplegarlo en Railway.

> **Estado (17/12/2026):** la app ya está **scaffoldeada** (Next.js 16 App Router, TS estricto,
> Tailwind 4, Drizzle con schema + migración inicial, Auth.js v5 protegiendo `/admin`). Compila y
> buildea. **Falta para correrla:** crear `.env` (`DATABASE_URL`, `AUTH_SECRET`), aplicar la migración
> y sembrar un usuario. La cara pública y el panel real son placeholders (se diseñan con `/feature`).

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

En `.env.local` (no se commitea; `.env*` está en `.gitignore`). **No se abren estos archivos ni se
copian sus valores** (regla de seguridad); se citan solo por nombre.

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL (Drizzle). |
| `AUTH_SECRET` | Secreto de Auth.js (generar con `npx auth secret`). |
| `AUTH_URL` / otras de Auth.js | Según versión y entorno. |

> Nada sensible va con prefijo `NEXT_PUBLIC_` (eso llega al cliente). Secretos y connection string
> viven solo en el servidor.

## Desarrollo

```bash
# 1. Dependencias
pnpm install

# 2. Schema → base (Drizzle)
pnpm drizzle-kit generate   # genera migraciones desde src/lib/db/schema.ts
pnpm drizzle-kit migrate    # las aplica (en desarrollo, 'push' empuja el schema directo)

# 3. Datos iniciales (seeds)
#    - un usuario admin (contraseña HASHEADA, no texto plano)
#    - el catálogo de productos (con 'categoria' explícita, no por prefijo del nombre)

# 4. Servidor de desarrollo
pnpm dev                    # http://localhost:3000
```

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
| Login falla siempre | Falta `AUTH_SECRET`, o el usuario seed quedó sin hash válido. |
| El schema no coincide | Migraciones de Drizzle sin aplicar tras cambiar `schema.ts`. |
| Fechas corridas un día | Se calculó con UTC (`toISOString()`) en vez de zona Córdoba. |
| Gasto inesperado en Railway | Falta el usage limit, o hay un servicio extra corriendo. |

## El legacy no se levanta para desarrollar

`VerdeOliva/` (C#/WinForms) es referencia de solo lectura. No se compila ni se corre para trabajar en
el nuevo. Si alguna vez se quiere ver funcionando, su guía está en su propio `README.md` (requiere
Visual Studio, .NET 4.6, SQL Server y ajustar la connection string).
