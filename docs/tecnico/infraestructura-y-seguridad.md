# Infraestructura y seguridad

> **Última revisión:** 2026-12-31

Dónde corre Verde Oliva, cómo está el dominio/DNS/email, y el estado de seguridad de la app.
Complementa [arquitectura.md](arquitectura.md) (stack) e [instalacion-y-ejecucion.md](instalacion-y-ejecucion.md)
(env, migraciones, deploy). Los puntos abiertos viven en [deuda-tecnica-y-riesgos.md](deuda-tecnica-y-riesgos.md).

**Si un dato de acá contradice al panel real (Railway / Cloudflare / nic.ar), manda el panel.**

---

## 1. Hosting — Railway

- App Next + **Postgres** en el mismo proyecto Railway (plan **Trial** al 29/12; migrar a Hobby cuando
  se cargue tarjeta). Deploy por rama **`production`** con auto-deploy; pre-deploy corre
  `npm run db:migrate && npm run db:seed`. Detalle en instalacion-y-ejecucion.md.
- **Tope de gasto (usage limit):** todavía sin fijar. Sin tarjeta cargada no hay riesgo de factura
  (Railway pausa la app al terminar el trial, no cobra). Al pasar a plan pago, fijar ~USD 15–20.

## 2. Dominio y DNS — `somosverdeoliva.com.ar`

Registrado en **nic.ar**. DNS gestionado en **Cloudflare** (plan Free). Nameservers:
`melissa.ns.cloudflare.com` / `ruben.ns.cloudflare.com`.

| Registro | Tipo | Valor | Proxy | Para qué |
|---|---|---|---|---|
| `somosverdeoliva.com.ar` (apex) | CNAME | `…up.railway.app` | **Solo DNS** (gris) | La web, directo a Railway |
| `www` | CNAME | `somosverdeoliva.com.ar` | **Proxy** (naranja) | Redirección (ver abajo) |
| `_dmarc` | TXT | `v=DMARC1; p=quarantine; …` | — | Anti-spoofing de mail |
| `somosverdeoliva.com.ar` | TXT | `v=spf1 include:_spf.mx.cloudflare.net ~all` | — | SPF |
| `cf2024-1._domainkey` | TXT | DKIM de Cloudflare | — | DKIM |
| `somosverdeoliva.com.ar` ×3 | MX | `route1/2/3.mx.cloudflare.net` | — | Email Routing (reenvío) |

### `www` → dominio pelado (hecho 29/12)
El plan **Trial de Railway solo permite 1 dominio custom** (ya usado por el apex), así que **no** se
puede dar de alta `www` como dominio directo en Railway. Solución sin costo, hecha en Cloudflare:
- Registro `www` CNAME → apex, **con proxy** (naranja).
- **Regla de redirección** ("Redirigir de WWW a raíz"): `https://www.*` → `https://${1}` **301**,
  conservando ruta y query. Probado: `www.somosverdeoliva.com.ar/menu` → `somosverdeoliva.com.ar/menu`.

### DNSSEC — descartado (29/12)
Se había habilitado en Cloudflare, pero **nic.ar no ofrece cargar un registro DS para dominios `.com.ar`**:
su trámite (por TAD, con CUIT y clave fiscal) delega nameservers (NS), no DS, y la firma DNSSEC de `.com.ar`
sigue siendo un proyecto abierto de NIC Argentina. Sin el DS en el registrador no hay validación posible, así
que el 29/12 se **apagó DNSSEC en Cloudflare** para no dejarlo colgado en "pendiente". **No afecta a la web.**
Si en el futuro nic.ar habilita la carga de DS para `.com.ar`, se vuelve a activar en Cloudflare y se publica
el DS allá.

### Email (anti-spoofing)
SPF + DKIM + **DMARC** completos. DMARC agregado 29/12 con `p=quarantine` (el correo que falsifica el
dominio va a spam, sin rebote duro). **Ojo:** si algún día se manda correo *"como"* `@somosverdeoliva.com.ar`
desde otro servicio (ej. "enviar como" en Gmail), hay que sumar ese emisor al SPF o esos mails caen en
spam. Se puede endurecer a `p=reject` una vez confirmado que nadie envía desde el dominio por fuera de Cloudflare.

## 3. Capa de Cloudflare (WAF / anti-bots / geo) — no activa por ahora

El apex está en **"Solo DNS"**: el tráfico va **directo a Railway**, sin pasar por el proxy de
Cloudflare. Consecuencia: **WAF, Bot Fight, protección DDoS, geo-bloqueo y rate-limit de Cloudflare
NO aplican** hoy (solo aplican a registros con proxy).

**Decisión 29/12: no proxiar el apex por ahora.** Proxiar un dominio de Railway es delicado (si el
modo SSL no queda en *Full strict*, puede tirar la web abajo), y la seguridad real está en la app
(ver §4). Si más adelante se quiere la capa perimetral (incluido **geo-bloquear `/admin` a Argentina**),
se hace en una pasada aparte, con SSL *Full (strict)* y monitoreando que la web no se caiga.

> Aclaración: "que los pedidos vengan solo de Argentina" no aplica — la web pública **no recibe
> pedidos** (se arman en el cliente y van por WhatsApp). Lo que tendría sentido geográfico es blindar
> `/admin`, y eso requiere proxiar el apex.

## 4. Seguridad de la aplicación

Auditoría de solo-lectura del **29/12/2026** sobre auth/authz, capa de datos, deep link de WhatsApp,
XSS, secretos, hashing, validación y datos de clientes.

### Verificado OK
- **Auth del admin:** cada Server Action y route handler bajo `/admin` verifica la sesión en el
  servidor (no solo el proxy). Exports de reportes/horas exigen rol `admin`.
- **SQL:** todo por Drizzle parametrizado; sin SQL crudo interpolado.
- **Deep link WhatsApp** (`src/lib/whatsapp.ts`): mensaje con `encodeURIComponent`, teléfono reducido a dígitos. Sin inyección.
- **XSS:** sin `dangerouslySetInnerHTML` en `src/`.
- **Secretos:** nada sensible en `NEXT_PUBLIC_`; `DATABASE_URL`/`AUTH_SECRET` solo en servidor.
- **Contraseñas/PIN:** bcrypt cost 12; `compare` con error genérico (sin enumeración de usuarios).
- **Validación:** zod en todas las entradas del operador; dinero en centavos; **total y envío se
  recalculan en el servidor**; descuento/recargo forzados a 0 si no es admin.
- **Cookies/sesión:** Auth.js v5 (JWT), defaults seguros (httpOnly, sameSite=lax, secure en prod). `trustHost: true` correcto detrás del proxy de Railway.
- **Datos de clientes (Ley 25.326):** la cara pública no escribe en la base; el detalle de pedidos vive solo en el admin autenticado.

### Hallazgos y estado
| Sev. | Qué | Estado |
|---|---|---|
| **ALTO** | `cerrarPedido` y `editarPedido` (`pedidos/nuevo/acciones.ts`) leían el rol pero **no rechazaban si no había sesión** → un actor sin login podía crear/editar pedidos (una Server Action es un endpoint POST global; el proxy solo cubre `/admin`). | **Resuelto 29/12** — se exige sesión al inicio de ambas acciones. Commit `2827112`. |
| **MEDIO** | D2: Productos (incl. aumento por rubro) y Zonas los podía tocar un `operador`; debían ser solo `admin`. Las acciones verificaban sesión, no rol. | **Resuelto 29/12** — rol `admin` en las acciones + `redirect('/admin')` en las páginas. Commit `96e8751`. (Era N13 de deuda.) |
| **BAJO** | Rate-limit del fichaje (`fichaje/acciones.ts`) en memoria, por-proceso y por-`empleadoId`: no cubre ataque distribuido ni rotación de IDs. | **Aceptado** — con PIN, error genérico y una sola instancia en Railway es razonable. Se reinicia en cada deploy. |

### Pendientes de seguridad
- **Usage limit de Railway** al pasar a plan pago (§1).
- **Acceso público del Postgres activado** (§5): la base quedó expuesta a Internet para el backup
  diario. Riesgo aceptado (contraseña random + SSL). Si se sospecha filtración de la connection
  string, rotar la contraseña del Postgres en Railway y actualizar el secret.
- **Opcional:** proxiar el apex para activar la capa perimetral de Cloudflare (§3).

## 5. Backups de la base de datos (desde 29/12)

Backup **automático diario** de la base de **producción**, gratis, por **GitHub Actions**.

- **Repo privado** `github.com/ErikGaston/verde-oliva-backups` (separado del repo del código, que es
  **público**). Un solo archivo: `.github/workflows/backup.yml`.
- **Qué hace:** todas las noches a las **03:00 de Córdoba** (`cron '0 6 * * *'` = 06:00 UTC) corre
  `pg_dump --format=custom` contra la base de producción y sube el resultado como **artifact**
  (`verde-oliva-backup`), con retención **30 días**. También se puede correr a mano
  (`workflow_dispatch`) desde la pestaña **Actions**.
- **Credencial:** el secret `PROD_DATABASE_URL` del repo (la URL **pública** de Railway,
  `…proxy.rlwy.net`). Lo cargó Erik; no está en el código.
- **Restaurar:** bajar el `.dump` de Actions → el run → Artifacts, y `pg_restore` contra la base destino.
- **Por qué repo aparte y privado:** el dump tiene datos de clientes (PII). En el repo del código, que
  es público, los artifacts serían descargables por cualquiera; repo privado = artifacts solo accesibles
  por Erik.
- Verificado 29/12: run manual #1 **Success**, 1 artifact generado.

### Acceso público del Postgres (requisito del backup)
Para que GitHub (externo a Railway) pueda conectarse a la base, se activó **"Public access"** del
Postgres en Railway (TCP proxy, host `…proxy.rlwy.net`, 29/12). Antes la base solo era alcanzable por
la red interna de Railway.
- **Riesgo aceptado por Erik (29/12):** el puerto de la base queda expuesto a Internet. Mitigación: la
  **contraseña de Railway es larga y aleatoria** + **SSL**; la connection string vive solo en las
  variables de Railway (privadas) y en el secret de GitHub (encriptado, repo privado). El tráfico
  público se factura como egress (despreciable para un dump chico).
- **Si alguna vez se sospecha filtración:** rotar la contraseña del Postgres en Railway (regenera la
  connection string) y actualizar el secret `PROD_DATABASE_URL`.
- Alternativa evaluada y descartada por más compleja: correr el `pg_dump` **dentro** de Railway (sin
  exponer la base) y empujar el dump afuera — requería un token de escritura de GitHub dentro de
  Railway y hacía crecer el repo sin fin con binarios.

## 6. Monitoreo y alertas (desde 29/12) — todo gratis

- **Deploy falla / servicio crashea → Railway.** Railway envía **mail por defecto** al owner
  (`erikgastonmartinez@gmail.com`) cuando un deploy falla o el servicio se cae. No hay toggle que
  activar; viene así de fábrica.
- **El sitio no responde → UptimeRobot** (plan Free). Cuenta de Erik (registrada con GitHub). Monitor
  HTTP sobre `https://somosverdeoliva.com.ar`, chequeo cada **5 min**, alerta por **email**. Detecta
  caídas que Railway no ve (DNS, dominio, error general) aunque el servicio figure "online".
  Panel: `dashboard.uptimerobot.com`.
- **Errores de código en vivo → Sentry** (plan gratuito Developer). Organización `proyectos-prod`
  (de Erik, separada de otros proyectos), proyecto `verde-oliva`. SDK `@sentry/nextjs` integrado en
  el código (`src/instrumentation*.ts`, `src/sentry.server.config.ts`, `next.config.ts`,
  `src/app/global-error.tsx`). Configurado **solo errores**: sin performance ni grabación de sesiones,
  para no gastar la cuota (5.000 errores/mes). **No recolecta datos personales** (`dataCollection`
  todo en false, en `src/lib/sentry-pii.ts`): el error llega con mensaje y stacktrace, pero sin
  valores de variables, cuerpos de request, cookies, headers ni datos de la base, y con el almacenamiento de IPs desactivado en el proyecto Sentry — Ley 25.326. Se
  activa solo si existe la env var `NEXT_PUBLIC_SENTRY_DSN` (sin ella no se inicializa, así dev no
  gasta cuota). **Estado (31/12): activo en producción.** El código entró a `production` en el PR #38 (30/12);
  el 31/12 se cargó `NEXT_PUBLIC_SENTRY_DSN` en Railway (servicio verde-oliva) y el redeploy (sin corte) lo dejó
  capturando errores reales; verificado end-to-end en local (el error de prueba llegó sin datos personales).
  El DSN es público (va al bundle del cliente), no es un secreto. No subimos source
  maps (sin `authToken`): los stacktraces de prod quedan sobre el código minificado — mejora opcional.
- **Aviso instantáneo de errores nuevos → Telegram** (31/12). Cada **issue nuevo** de Sentry se reenvía
  al Telegram de Erik por el bot `verdeoliva_bot` ("Verde Oliva Alertas"). Lo recibe el Route Handler
  `src/app/api/alertas/sentry/route.ts` (lógica pura + tests en `src/lib/alertas-telegram.ts`): valida la
  **firma HMAC-SHA256** del webhook —Internal Integration **"Alertas Telegram"** en Sentry (org
  `proyectos-prod`), suscrita a `issue.created`—, arma un mensaje en texto plano (título, shortId, link al
  issue) y lo manda con el Bot API. Env vars en Railway (cargadas el 31/12): `SENTRY_WEBHOOK_SECRET` (firma),
  `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. **Verificado end-to-end en producción (31/12):** un error de prueba
  generó el issue y el aviso llegó al Telegram. Gratis (Internal Integration + Bot API; en el plan free de Sentry
  Slack/Discord son de pago, el webhook propio no). Para que el bot pueda escribir, el usuario tiene que iniciar
  el chat con `/start` una vez.
- **Diferido / mejoras:** aviso de **deploys** de Railway a Telegram (hoy solo por mail); instrumentar
  navegaciones client-side en Sentry (`onRouterTransitionStart` en `instrumentation-client.ts`, hoy warning en el
  build) y subir source maps (ver arriba).
