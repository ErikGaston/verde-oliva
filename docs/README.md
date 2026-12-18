# Documentación — Verde Oliva

Documentación del repositorio **`verde-oliva`**: el sistema de gestión de **Verde Oliva**, una
rotisería / local de comida rápida. El objetivo de esta carpeta es que cualquier persona (o una
futura sesión de trabajo) entienda **qué es el sistema, cómo está construido y de dónde viene** sin
tener que leer todo el código.

> **Última revisión:** 2026-12-17

## Contexto en una línea

Verde Oliva es una **app web** con **dos caras** en un solo proyecto Next.js:

- **Pública (sin login):** landing + catálogo/menú donde el cliente arma el pedido y lo **envía por
  WhatsApp** al local (modelo simple tipo Pedix). **No hay pago online** — paga al recibir.
- **Admin (con login):** ABMC de productos y pedidos, consulta por fecha y reportes. Es lo que hacía
  el sistema de escritorio viejo, llevado a la web.

Es una **herramienta interna de un solo local**: no es SaaS, no es multi-tenant.

## Nuevo vs legacy

| | Sistema **nuevo** (lo que se documenta acá) | Sistema **legacy** (referencia) |
|---|---|---|
| Tipo | App web (pública + admin) | App de escritorio |
| Stack | Next.js + React + TS, Drizzle, PostgreSQL | WinForms, C#, SQL Server |
| Ubicación | este repo (`verde-oliva/`) | subcarpeta [`../VerdeOliva/`](../VerdeOliva/) |
| Rol | sistema a construir | solo referencia de dominio |

> El legacy **no** marca el stack del nuevo. Sirve para saber **qué** hace falta construir (entidades,
> pantallas, reglas), no **cómo**. Su schema SQL es punto de partida del modelo de datos; se rehace en
> Postgres + Drizzle, no se copia.

## Índice

### Producto — qué es y qué hace
- [Visión general](producto/vision-general.md) — qué es, para quién, alcance, actores.
- [Funcionalidades](producto/funcionalidades.md) — features de la cara pública y de la admin.
- [Glosario](producto/glosario.md) — términos de dominio (rubros, envío/retira, etc.).

### Técnico — cómo está construido
- [Arquitectura](tecnico/arquitectura.md) — stack, cómo encajan las piezas, estructura de carpetas.
- [Modelo de datos](tecnico/modelo-de-datos.md) — entidades en PostgreSQL + Drizzle.
- [Instalación y ejecución](tecnico/instalacion-y-ejecucion.md) — requisitos, env, migraciones, dev, deploy en Railway.
- [Deuda técnica y riesgos](tecnico/deuda-tecnica-y-riesgos.md) — puntos abiertos del nuevo y lecciones del legacy.

### Legacy — de dónde viene
- [Sistema legacy (referencia)](legacy/referencia.md) — qué era el sistema viejo y qué **no** repetir.

### Features — historial de construcción
- [Features](features/README.md) — una carpeta por funcionalidad construida con `/feature` (`NNN-slug/`).

### Benchmark — cómo lo resuelven los demás
- [Benchmark](benchmark/README.md) — relevamiento de sistemas conocidos (PedidosYa, Fudo, Uber Eats, KDS) antes de diseñar una pantalla. Alimenta las decisiones de producto/técnico, no las reemplaza.

## Stack (decidido 17/12/2026)

Next.js (App Router) + React + TypeScript · Tailwind CSS · backend en la propia capa de Next
(Route Handlers + Server Actions) · Drizzle ORM · PostgreSQL · Auth.js · deploy en Railway
(app + Postgres, plan Hobby, tope ~USD 15–20). Detalle en [Arquitectura](tecnico/arquitectura.md).

## Convenciones de estos documentos

- Lo **decidido** se escribe como tal; lo que es **propuesta derivada del legacy** (p. ej. tipos de
  columnas) se marca **"Propuesta / a validar"**; lo que Erik todavía no bajó se marca **"A definir"**.
- **Si un doc contradice al código, manda el código** (regla del proyecto).
- Idioma: **español rioplatense**. Zona horaria: `America/Argentina/Cordoba`.
- La info del legacy sale de leer su código en `../VerdeOliva/`; no hay datos inventados.
