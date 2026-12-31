# PRIORIDAD — Verde Oliva

> **Última revisión:** 2026-12-31

La **lista única** de qué se hace y en qué orden (regla `.claude/rules/04-prioridad.md`). No hay otra.
Se lee al empezar una sesión de trabajo y se actualiza antes de terminar.

El alcance está partido en **tickets `VO-N`**, agrupados en **fases ordenadas por dependencia** (no son
sprints con calendario: Verde Oliva compite por tiempo con otros frentes de Erik, así que no se fijan
fechas; el orden lo manda la dependencia, no el almanaque). Cada pantalla se construye con **`/feature`**
y deja su carpeta en `docs/features/NNN-slug/`.

**Leyenda de estado:** ⬜ Pendiente · 🟡 En curso · ✅ Hecho · ⛔ Bloqueado.
**Esfuerzo:** estimación honesta de tiempo de desarrollo (no incluye los gates de aprobación).
**Prototipo:** el mockup HTML **ya aprobado por Erik** (18/12/2026) que `/feature` toma como diseño del
Gate 1 — no se rediseña desde cero. Están en `docs/benchmark/mockups/diseno-final/` (abrir `index.html`
para navegarlos). Los tickets sin pantalla (entorno, seed, impresión, deploy) no tienen.

---

## ▶ Empezá por acá — estado al 2026-12-31

**Si abrís una sesión de Verde Oliva, leé este bloque primero.** Es la única fuente de "qué sigue":
no deduzcas el próximo paso del código ni de otro doc. Si algo acá quedó viejo, es un bug de proceso —
avisá y corregilo, no improvises.

- **Alcance:** cerrado. 11 módulos definidos; ampliación + fichaje + decisiones D1–D9 y descuentos
  (solo admin) resueltas el 21/12. Detalle en [`docs/producto/modulos.md`](docs/producto/modulos.md).
- **Código:** todas las pantallas leen y guardan datos reales. **No queda ninguna con datos de muestra ni
  en stub.** El 29/12 se cerraron en `development` VO-3, VO-4, VO-12, VO-14/15/16, VO-21, VO-22, VO-23,
  VO-27, VO-28, VO-32, VO-34 y VO-35 (qué se hizo y con qué commit, en las tablas y en el registro de cambios).
- **Benchmark (30/12):** se comparó VO contra software de gestión gastronómica AR (Fudo, Bistrosoft, etc.) y
  contra el pedido online de locales chicos (Whapido/ex-Pedix, PedidosYa, catálogo de WhatsApp). Salió una
  **Fase 1.d** (abajo) con mejoras priorizadas por esfuerzo/valor. **Hechos** los 3 rápidos (VO-36/37/38,
  30/12, verificados en Chrome; falta solo verlos en un celular real como el resto de la cara pública);
  documentadas para después las de valor medio (VO-39…43) y las decisiones grandes (VO-44/45, en
  [decisiones/README.md](docs/decisiones/README.md) D12/D13). **La descripción de producto ya existía** — se
  carga desde el admin, no es código.
- **Producción al día (30/12).** El 29/12 `production` quedó con el trabajo de ese día + los 2 fixes de
  seguridad (hasta `6eaca06`, PR #30, deploy ACTIVE y verificado). **El 30/12 Erik publicó VO-36/37/38 + el
  logo clickeable** (tip `788061f`; incluye `0bd3752`/`0f3246a`), y poco después el **PR #38** llevó el resto de
  `development` a `production` (tip `955e552`), **Sentry incluido**. El **31/12** se cargó `NEXT_PUBLIC_SENTRY_DSN`
  en Railway: **Sentry quedó activo en producción**. `production` solo se publica con pedido explícito de Erik.
- **Al traer `development`:** correr `npm run db:migrate` en la base de desarrollo (por la 0008, ya en prod).
- **Qué sigue, en orden:**
  1. **Ver el admin y el menú en un celular y en la POS reales** (VO-33 y lo del 29/12): se probó la lógica
     de cada pantalla, no cómo se ve ni el sonido en un equipo real. Incluye el **visor al cliente (VO-34)**
     en la 2ª pantalla física de 11.6".
  2. **VO-18:** fijar el tope de gasto de Railway (~USD 15-20). *(Erik — sin tarjeta cargada no hay riesgo de factura; el trial pausa la web, no cobra.)*
  3. **VO-19:** instalar la tickeadora y probar la impresión real. *(con Gabi)*
  4. **VO-20:** cortar el sistema viejo. *(con Gabi)*
  - ✅ Publicar los fixes de seguridad en `production` — hecho (29/12, PR #30, deploy ACTIVE, smoke test OK).
  - ✅ DNSSEC — descartado (29/12): nic.ar no permite cargar DS para `.com.ar`; se apagó en Cloudflare.
  - ✅ Backups automáticos de la base — hechos (29/12): `pg_dump` diario a las 3am por **GitHub Actions** al
    repo privado `verde-oliva-backups`, retención 30 días, verificado. Para esto se activó el **acceso público
    del Postgres** en Railway (riesgo aceptado por Erik). Detalle en [infraestructura-y-seguridad.md](docs/tecnico/infraestructura-y-seguridad.md) §5.
  - ✅ Alertas (gratis) — hechas (29/12): Railway avisa por mail si un deploy falla o el servicio crashea;
    **UptimeRobot** (cuenta de Erik) pingea `somosverdeoliva.com.ar` cada 5 min y avisa por mail. §6 del mismo doc.
  - ✅ **Sentry** (errores de código en vivo, gratis) — **activo en producción (31/12)**: org `proyectos-prod` +
    proyecto `verde-oliva`, solo-errores, **sin datos personales** (`dataCollection` off), IPs desactivadas. El código
    entró a `production` en el PR #38 (30/12); el 31/12 se cargó `NEXT_PUBLIC_SENTRY_DSN` en Railway y el redeploy
    (sin corte) lo encendió. Verificado end-to-end (en local y en producción).
    Detalle en §6 del mismo doc.
  - ✅ **Aviso de errores a Telegram** (31/12): cada issue nuevo de Sentry llega al instante al Telegram de Erik
    por el bot `verdeoliva_bot` ("Verde Oliva Alertas"), vía webhook `src/app/api/alertas/sentry/route.ts` (firma
    HMAC). **Verificado end-to-end en producción.** Detalle en §6.
- **Datos reales que faltan (los cargan Erik/Gabi desde el admin; no se inventan):**
  - **Zonas de envío con su costo** (`/admin/zonas`). Sin zonas, el menú público toma el envío "a confirmar".
  - **Monto mínimo de pedido** (`/admin/configuracion`). En 0 = sin mínimo.
  - **Horarios reales** (`/admin/configuracion`). Hasta que se guarde esa pantalla, la web usa los de
    `src/lib/config-local.ts`, que son de ejemplo. Al guardarla conviene revisar también el WhatsApp.
  - **Empleados** con su PIN (`/admin/empleados`).
- **Seguridad (auditoría 29/12):** se revisó la app (auth, datos, WhatsApp, XSS, secretos, hashing). Base sólida;
  2 hallazgos, corregidos y **ya publicados en `production`** (PR #30, deploy ACTIVE):
  - **ALTO** (`2827112`): `cerrarPedido`/`editarPedido` no exigían sesión → sin login se podían crear/editar pedidos. Corregido.
  - **MEDIO / D2** (`96e8751`): Productos (y aumento por rubro) y Zonas ahora exigen rol `admin` en server, como el resto del admin.
  - Detalle y el BAJO aceptado (rate-limit del fichaje) en [infraestructura-y-seguridad.md](docs/tecnico/infraestructura-y-seguridad.md).
- **Rate limiting (VO-46 ✅, 31/12):** límite general por IP en `proxy.ts` (120 req/min → 429) sobre todos los
  endpoints, más freno de fuerza bruta en el login (5 fallos/IP → 1 min, en `authorize()`). Faltaba: el login no
  tenía límite de intentos. Verificado en Chrome. **Ya en `production`** (tip `32b6be2`). El límite es por
  proceso/instancia; en Railway Hobby (una instancia) alcanza.
- **Headers de seguridad (VO-47 ✅, 31/12):** `next.config.ts` ahora manda en todas las respuestas
  `Content-Security-Policy: frame-ancestors 'none'` + `X-Frame-Options: DENY` (clickjacking, incluido el
  login), `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security` (1 año, sin preload) y
  `Permissions-Policy`. Faltaba: el sitio salía sin ningún header de seguridad. **No** incluye CSP de
  `script-src`/`connect-src` (lockdown de scripts): necesita nonces por los scripts inline de Next + Sentry, es
  pieza aparte. Verificado con `curl` en `/`, `/admin/login`, `/menu` y una ruta API (los 6 headers presentes,
  nada se rompió). **Falta** publicarlo en `production`.
- **Dominio (29/12):** `www.somosverdeoliva.com.ar` ahora redirige al dominio pelado (regla en Cloudflare); email con SPF+DKIM+DMARC. DNSSEC se descartó (nic.ar no lo soporta para `.com.ar`) y se apagó en Cloudflare.
- **Riesgo técnico N1 (resuelto, spike VO-11):** impresión térmica — enfoque elegido (Chrome `--kiosk-printing` + fallback QZ Tray) en [impresion-termica.md](docs/tecnico/impresion-termica.md). La impresión en el equipo real es VO-19.

### Reglas para no pisarnos (varias sesiones a la vez)
1. **Antes de tomar un ticket:** marcalo 🟡 acá con tu sesión (ej. `🟡 [5b6865]`) y guardá el archivo.
   Si ya está 🟡 de otra sesión, tomá otro.
2. **Antes de cerrar la sesión:** `commit` + `push` de lo que tocaste. **No dejes cambios sin
   commitear** — la próxima sesión se los encuentra huérfanos y no sabe de quién son ni si pisarlos.
3. **Al terminar un ticket:** pasalo a ✅ con fecha y **actualizá este bloque** (estado + próximo paso).
4. **Docs:** las decisiones van a `docs/` (producto/tecnico/decisiones); los tickets y el orden, acá.
   Una sesión que decide algo y no lo escribe, lo perdió.

---

## Fase 0 — Base (destraba todo lo demás)

| Ticket | Qué | Esf. | Dep. | Prototipo | Estado |
|---|---|---|---|---|---|
| **VO-1** | Entorno ejecutable: `.env` (`DATABASE_URL`, `AUTH_SECRET`), Postgres de dev (Neon/Railway), aplicar migración. *(El `.env` lo crea Erik; no se abre.)* | 1-2 h | scaffold ✅ | — (sin pantalla) | ✅ [ce3654] Local ejecutable (28/12): base **Neon de dev** (`verde-oliva-dev`), 8 migraciones aplicadas + seed (admin + carta 94 prod.), app corriendo. Producción ya cubierta (VO-18/20). |
| **VO-2** | Seed: usuario admin (hash) + catálogo mínimo de prueba. | 1 h | VO-1 | — (sin pantalla) | ✅ Corre en el **pre-deploy de Railway** (prod) y en local (28/12, [ce3654]): `scripts/seed.ts` siembra admin + carta real (94 prod.) + adicionales. |
| **VO-3** | Login del admin (pantalla + flujo Auth.js) y layout protegido de `/admin`. | 3-4 h | VO-2 | [A1 login](docs/benchmark/mockups/diseno-final/admin-login.html) | ✅ Entrar, salir y proteger `/admin` funcionan con usuarios reales; en uso en producción desde el 23/12 · [feat](docs/features/001-login-admin/00-plan.md) |
| **VO-4** | Shell del admin: navegación táctil 1366×768, layout base, tokens de UI (skill `ui-ux`). | ~0.5 día | VO-3 | [A2 inicio](docs/benchmark/mockups/diseno-final/admin-home.html) | ✅ (29/12, `81e83af`) Inicio con datos reales: pedidos del día, en curso y últimos pedidos; el total vendido lo ve solo `admin` · [feat](docs/features/002-shell-admin/00-plan.md) |

## Fase 1 — Admin núcleo (reemplaza el sistema viejo → métrica 1)

| Ticket | Qué | Esf. | Dep. | Prototipo | Estado |
|---|---|---|---|---|---|
| **VO-5** | Productos: listado + ABM (alta/edición/baja, disponibilidad). | ~1 día | VO-4 | [A6 listado](docs/benchmark/mockups/diseno-final/admin-productos.html) · [A7 form](docs/benchmark/mockups/diseno-final/admin-producto-form.html) | ✅ [ce3654] Persistencia real + **verificada en Chrome** (28/12); capa de datos `db/productos.ts`+`rubros.ts`, actions con `auth()`, refresco en vivo de la lista arreglado — **patrón para los demás tickets** · [feat](docs/features/003-productos-admin/00-plan.md) |
| **VO-6** | Productos: aumento de precio por rubro. | 2-3 h | VO-5 | [A8 aumento](docs/benchmark/mockups/diseno-final/admin-aumento-rubro.html) | ✅ [eefc99] persistencia real (28/12): `aumentarPreciosDeRubro` en `db/productos.ts` (reusa el dominio puro `aplicarAumento`, en transacción) + Server Action con `auth()`; aplica en vivo, limpia el valor y revalida `/admin/productos` + `/menu`. Round-trip +10% verificado en Neon-dev + Chrome. UI por [5b6865] · [feat](docs/features/004-aumento-rubro/00-plan.md) |
| **VO-7** | Zonas de envío: ABM (nombre + costo). | 2-3 h | VO-4 | [A9 zonas](docs/benchmark/mockups/diseno-final/admin-zonas.html) | ✅ [ce3654] Persistencia real + **verificada en Chrome** (28/12); `db/zonas.ts`, actions con `auth()`, baja bloqueada si la zona tiene pedidos · [feat](docs/features/005-zonas-envio/00-encuadre.md) |
| **VO-8** | Pedidos — alta: carga (productos, cantidades, entrega+zona, datos, notas); **total calculado en el servidor** (lógica pura con test). | 1.5-2 días | VO-5, VO-7 | [A3 tomar pedido](docs/benchmark/mockups/diseno-final/admin.html) | ✅ [3e2440] persistencia real (28/12, `545158e`): `db/pedidos.ts`, `crearPedido` transaccional con envío + total server-side, patrón VO-5; round-trip contra Neon-dev + Chrome. UI por [5b6865] · [feat](docs/features/008-tomar-pedido/00-plan.md) |
| **VO-9** | Pedidos — lista + búsqueda/filtro (fecha, estado, origen) + detalle. | ~1 día | VO-8 | [A4 lista](docs/benchmark/mockups/diseno-final/admin-pedidos.html) · [A5 detalle](docs/benchmark/mockups/diseno-final/admin-pedido-detalle.html) | ✅ [3e2440] persistencia real (28/12, `545158e`): `listarPedidos`/`obtenerPedido` relacionales + `db/adicionales.ts` (lectura), pages con `connection()`+`Suspense`; Neon-dev + Chrome. UI por [5b6865] · [feat](docs/features/009-pedidos-lista/00-plan.md) |
| **VO-10** | Pedidos — editar + cambiar estado (`en_preparacion→listo→entregado`) + cancelar. | ~1 día | VO-9 | [A5 detalle](docs/benchmark/mockups/diseno-final/admin-pedido-detalle.html) | ✅ [3e2440] persistencia real (28/12, `926d3bf`): mutaciones en `db/pedidos.ts` (editar/estado/cancelar/eliminar) + 4 Server Actions con `auth` + guardas puras (puedeEditar/puedeTransicionar/puedeCancelar/esEstadoFinal); round-trip Neon-dev. UI por [5b6865] · [feat](docs/features/012-pedidos-estado-edicion/00-plan.md) |
| **VO-11** | Tickets: armado de las 2 copias (comanda + comprobante) + impresión desde el dashboard. **Incluye resolver el *cómo* técnico** (riesgo N1). | 1-2 días | VO-8 | — (salida impresa, sin pantalla) | ✅ [8d8703] slice de contenido pusheado (28/12, `2d6fdf8`): módulo puro `ticket.ts` (comanda + comprobante, 40 col) + botón Imprimir + vista previa en el detalle del pedido. *Cómo* técnico resuelto (spike): Chrome `--kiosk-printing` + fallback QZ Tray · [doc](docs/tecnico/impresion-termica.md). **Transporte/hardware real → VO-19** (con Gabi e impresora real). |
| **VO-12** | Reportes: listado por rango de fechas + total vendido (zona Córdoba). | 0.5-1 día | VO-9 | [A10 reporte](docs/benchmark/mockups/diseno-final/admin-reporte.html) | ✅ (29/12, `81e83af`) Lee los pedidos reales, rango por URL y **export `.xlsx`** · [feat](docs/features/007-reportes/00-encuadre.md) |
| **VO-13** | Usuarios: ABM del staff (rol `admin`/`operador`). *(Puede ir más tarde; el seed cubre el arranque.)* | ~0.5 día | VO-4 | [A11 lista](docs/benchmark/mockups/diseno-final/admin-usuarios.html) · [A12 form](docs/benchmark/mockups/diseno-final/admin-usuario-form.html) | ✅ [ce3654] Persistencia real + **verificada en Chrome** (28/12); `db/usuarios.ts`, bcrypt, rol admin, email único, guardas (no borrarse / último admin) · [feat](docs/features/006-usuarios-admin/00-plan.md) |

## Fase 1.b — Ampliación de alcance (decidida 21/12/2026)

Surgió del análisis por módulos + benchmark; Erik aprobó todas el 21/12. Detalle y deltas de datos en
[`docs/producto/modulos.md`](docs/producto/modulos.md) § "Ampliación de alcance". **Suma ~6-8 días de
desarrollo** al MVP: no es gratis, y compite por tiempo con los frentes con fecha de Erik. Se intercala,
no corre en bloque. Ningún ticket tiene mockup todavía: la pantalla se diseña en el `/feature`.

| Ticket | Qué | Esf. | Dep. | Prototipo | Estado |
|---|---|---|---|---|---|
| **VO-21** | Rubros como entidad (ordenables, `activo`) + orden del menú (`posicion` en productos); migrar `categoria`→`rubro_id`. **Va antes de VO-6.** | ~1 día | VO-5 | — (diseñar con `/feature`) | ✅ (29/12, `8e4899f`) Alta, cambio de nombre, orden, activar y baja guardan; también el orden de los productos dentro del rubro · [feat](docs/features/020-rubros-entidad/00-encuadre.md) |
| **VO-22** | Configuración del local: fila única (nombre, **nº de WhatsApp destino**, dirección, **mínimo de pedido** global solo-envío, toggle **"cerrado hoy"**) + pantalla admin. | 2-3 h | VO-4 | — (diseñado sin mockup) | ✅ (29/12, `09e0409`) Tabla `configuracion` (migración **0008**); landing, menú, WhatsApp y tickets usan lo guardado. "Cerrado hoy" se apaga solo al otro día · [feat](docs/features/010-configuracion-local/00-encuadre.md) |
| **VO-23** | Horarios de atención + aviso "cerrado" en la cara pública (**avisa, no bloquea**). | 3-4 h | VO-22, VO-14 | — (diseñado sin mockup) | ✅ (29/12, `09e0409`) Los horarios de los 7 días se guardan y la web los usa · [feat](docs/features/011-horarios-cerrado/00-encuadre.md) |
| **VO-24** | Pedido — forma de pago (`efectivo`/`transferencia`/`tarjeta`) + vuelto (efectivo); descuentos/recargos manuales. | 3-4 h | VO-8 | — (ajusta A3/A5) | ✅ [3e2440] ya persistía vía VO-8/10 (los 4 campos de pago caen de `camposPedido`; `leerPago` fuerza descuento/recargo a 0 para no-admin), verificado end-to-end contra Neon-dev (28/12), **sin cambios de código**. UI+dominio por [5b6865] (Gate 1 22/12) · [feat](docs/features/013-pedido-pago/00-encuadre.md) |
| **VO-25** | Pedido — `usuario_id` responsable + estado **`en_camino`** (solo envíos) + timestamps por transición. | 3-4 h | VO-10 | — (ajusta A5) | ✅ [3e2440] persistencia real (28/12, `35fc0b5`): responsable (usuario_id al crear, cancelado_por al cancelar) resuelto por email (`obtenerUsuarioIdPorEmail`); lista/detalle muestran responsable y canceladoPorNombre (join). `en_camino` + timestamps ya venían de VO-10. Round-trip Neon-dev. UI por [5b6865] · [feat](docs/features/014-pedido-en-camino/00-encuadre.md) |
| **VO-26** | Libreta de clientes: autocaptura por teléfono + autocompletar en el alta (solo para tomar pedidos). | ~0.5-1 día | VO-8 | — (diseñar con `/feature`) | ✅ [3e2440] libreta derivada de pedidos reales: `listarClientesLibreta()` (dominio `armarLibreta`), cableada en nuevo/editar pedido; `_libreta-muestra.ts` borrado. Verificado contra Neon-dev (commit 5a0b4f5) · [feat](docs/features/018-libreta-clientes/00-encuadre.md) |
| **VO-27** | Adicionales con precio (entidad + enganche a la línea con snapshot; **lista global**, sin asociar a rubro; admin y público). Lógica de total con test. | ~1-1.5 días | VO-5, VO-8 | — (ajusta A3/P2) | ✅ (29/12, `77b8c2a` + `24c9f97`) ABM que guarda, link en el rail y adicionales en el menú público, incluidos en el total y en el mensaje de WhatsApp |
| **VO-28** | Reportes ampliados: top de productos, ventas por rubro/origen/zona, ticket promedio, % cancelados, **pedidos por hora/día** (horas pico). | ~1 día | VO-12 | — (ajusta A10) | ✅ (29/12, `81e83af`) % cancelados, horas pico, top de productos y cortes por rubro/origen/zona con datos reales, también en el Excel · [feat](docs/features/016-reportes-ampliados/00-encuadre.md) |
| **VO-32** | Aviso sonoro al entrar un pedido nuevo a la cola del admin (A4). | ~2-3 h | VO-11 | — (ajusta A4) | ✅ (29/12, `a73aa8d` + `da43c53`) La lista de pedidos se actualiza sola cada 15 s y suena al entrar uno. Si el navegador no deja sonar hasta un toque, el botón lo dice. Falta oírlo en la POS · [feat](docs/features/023-aviso-sonoro/00-encuadre.md) |
| **VO-33** | Admin en el celular: todas las pantallas del panel usables a 360 px, sin cambiar la POS ni la lógica. | ~0.5 día | VO-4 | — (acomoda el diseño aprobado) | 🟡 Código hecho (29/12): variante `celular:` (<1024 px, solo `screen`), menú desplegable, tablas como tarjetas, tomar pedido en dos vistas. `tsc`/`lint`/`build` ✓, 175 tests. **Falta verlo en un celular real.** |
| **VO-34** | Visor al cliente en la 2ª pantalla de la POS (11.6"): pedido en vivo + total, idle con QR al WhatsApp, "¡Gracias! Pedido #N" al cerrar. `BroadcastChannel`, sin backend ni base. | ~1 día | VO-8, VO-22 | — (prototipo en `docs/features/024`) | ✅ Hecho (29/12, `ec6f38c`): `/admin/mostrador` + sync por `BroadcastChannel` desde tomar pedido; QR server-side (`qrcode`). Verificado en Chrome (idle/QR, pedido en vivo, vuelto, Gracias #N, vuelta a idle). `tsc`/`lint`/`build` ✓, 207 tests. **Falta:** verlo en la 2ª pantalla real (va con VO-33) y la línea de envío (dev sin zonas). Editar un pedido **no** refleja, por privacidad. · [feat](docs/features/024-visor-cliente/00-encuadre.md) |
| **VO-35** | Visor idle = carrusel: alterna QR al WhatsApp con la carta (un rubro por vez, precios grandes), rotando solo. Lectura de productos/rubros, sin escritura. | ~0.5 día | VO-34 | — (prototipo en `docs/features/025`) | ✅ Hecho (29/12): `Idle` → carrusel (QR 15s ↔ rubro 9s); `listarCartaVisor` (rubros activos + disponibles) + `construirSecuenciaVisor` (puro, chunking de rubros grandes, con test). Verificado en Chrome (rota con datos reales). `tsc`/`lint`/`build` ✓, 212 tests. **Falta:** verlo en la 2ª pantalla real (va con VO-33). · [feat](docs/features/025-visor-carta/00-encuadre.md) |

## Fase 1.c — Control horario de empleados (RRHH, decidido 21/12/2026)

Pedido por los dueños: fichaje de entrada/salida + reporte mensual de horas para la liquidación
(estilo Humand). **Dominio nuevo (RRHH)**, aparte del sistema de pedidos; comparte POS y empleados.
Detalle en [`docs/producto/modulos.md`](docs/producto/modulos.md) § 11. ~2-3 días.

| Ticket | Qué | Esf. | Dep. | Prototipo | Estado |
|---|---|---|---|---|---|
| **VO-29** | Empleados: entidad `empleado` + ABM (nombre, activo, **PIN de 4 dígitos** hasheado; vínculo opcional a `usuario`). | ~0.5 día | VO-4 | — (diseñar con `/feature`) | ✅ [eefc99] persistencia real + **verificada en Chrome** (28/12): capa `db/empleados.ts` (nunca expone `pinHash`, join a usuarios), Server Actions con `auth()` + rol admin, **PIN hasheado con bcrypt** (opcional en edición), baja bloqueada si tiene fichajes. Entidad+ABM+migración 0004 por [ce3654]. **Patrón VO-13.** · [feat](docs/features/019-empleados-abm/00-encuadre.md) |
| **VO-30** | Fichaje: pantalla en el POS (seleccionar nombre **+ PIN de 4 dígitos** → Entrada/Salida); `empleado.pin_hash` hasheado; guarda marcas crudas; deriva jornadas. **Admin corrige** marcas. | ~1 día | VO-29 | — (diseñar con `/feature`) | ✅ [eefc99] persiste + **verificado en Chrome** (28/12): capa `db/fichajes.ts` (última marca por `DISTINCT ON`), **PIN verificado con `bcrypt.compare`**, el **servidor decide entrada/salida** por la última marca (no confía en el cliente), **rate-limit** en memoria (5 fallos/empleado → bloqueo 1 min), error genérico sin filtrar. Kiosco `/fichaje` (fuera de `/admin`) + dominio `derivarJornadas` por [ce3654] · [feat](docs/features/021-fichaje-pos/00-encuadre.md) |
| **VO-31** | Reporte de horas: por empleado, **total del mes** + detalle por día, **exportable a Excel `.xlsx`** (para liquidación). | ~1 día | VO-30 | — (diseñar con `/feature`) | ✅ [eefc99] reporte conectado a datos reales + **export `.xlsx` real** (exceljs), verificado en Chrome (28/12): `marcasDelMes()` + `reporteDeHoras`, **navegación de mes por URL**; export vía **route handler `/admin/horas/export`** (con `auth()`+rol admin, hojas Resumen+Detalle). Dominio `reporteDeHoras` por [ce3654] · [feat](docs/features/022-reporte-horas/00-encuadre.md) |

## Fase 1.d — Mejoras de benchmark (decidido 30/12/2026)

Salieron del benchmark del 30/12 (relevamiento de gestión gastronómica AR + pedido online de locales
chicos; fuentes y fecha en el registro de cambios y en [decisiones/README.md](docs/decisiones/README.md)
D12/D13). Erik eligió: **hacer los 3 rápidos ahora**, documentar los de valor medio para después, y dejar
los grandes como decisión. **No rompen el modelo** (un local, sin pago online, web pública sin base).
Van **directo en `development`** (incrementos sobre pantallas ya aprobadas); se documentan acá, sin carpeta
`docs/features/` nueva.

| Ticket | Qué | Esf. | Dep. | Estado |
|---|---|---|---|---|
| **VO-36** | **Nota/aclaración por ítem** en el menú público ("sin cebolla", "bien cocida"): se suma a cada línea del pedido y viaja en el mensaje de WhatsApp. (Hoy solo hay aclaración a nivel pedido.) | chico | VO-14 | ✅ (30/12, [3e2440]) `ItemCarrito.nota` + `cambiarNota`; input por tarjeta; va al mensaje bajo su ítem. Verificado en Chrome. |
| **VO-37** | **Confirmación del envío por WhatsApp**: tras tocar "Pedir por WhatsApp", avisar "abrí WhatsApp y apretá Enviar" + reabrir el link, para no perder pedidos que se arman y no se mandan. | chico | VO-16 | ✅ (30/12, [3e2440]) Panel de confirmación tras tocar enviar, con "Volver a abrir WhatsApp". Verificado en Chrome. |
| **VO-38** | **Repetir último pedido**: guardar el último carrito en el navegador (localStorage, sin cuenta ni datos en la base) y ofrecer rearmarlo, reconstruido contra el menú actual (precios de hoy, sin ítems que ya no están). | medio | VO-15 | ✅ (30/12, [3e2440]) `src/lib/ultimo-pedido.ts` (localStorage) + `reconstruirCarrito`; banner al volver, lee con `useSyncExternalStore`. Verificado en Chrome (rearma ítem+nota+entrega). |
| **—** | *Descripción del producto en el menú.* **Ya existe** (columna `descripcion`, textarea en el admin, se ve y se busca en el menú). Solo falta **cargar las descripciones reales** desde el admin (dato, no código). | — | — | ✅ (ya estaba) |
| **VO-39** | **Fotos de producto en el menú**: subir imagen desde el admin + mostrarla en la ficha. Baja el abandono. Requiere almacenamiento de imágenes. | medio | VO-5, VO-14 | ⬜ |
| **VO-40** | **Arqueo / cierre de caja por turno**: entidad "turno de caja" (apertura/cierre) + reporte que concilia la plata por medio de pago. VO ya guarda la forma de pago por pedido; falta el turno y el arqueo. Cierra el día y cuadra la caja. | chico-medio | VO-10, VO-12 | ⬜ |
| **VO-41** | **Programar el pedido para más tarde / franja horaria**: elegir cuándo se quiere (hoy el campo "Hora" es texto libre). Útil para tomar pedidos cuando el local está cerrado ahora. | medio | VO-15, VO-23 | ⬜ |
| **VO-42** | **Venta por peso/kilo**: tipo de producto por kg (pollo, milanesas) con precio por kilo y cantidad en gramos/kg. Específico de rotisería; ningún POS gastronómico lo trata bien. | chico-medio | VO-5, VO-8 | ⬜ |
| **VO-43** | **Stock por insumo/receta**: insumos + receta por producto; descuenta al vender y mide el costo real. Dominio nuevo. Evita quedarse sin mercadería. | medio-grande | VO-5, VO-8 | ⬜ |

**Grandes (decisión de negocio/arquitectura — no se arrancan sin definición de Erik):**

| Ticket | Qué | Esf. | Estado |
|---|---|---|---|
| **VO-44** | **Facturación electrónica ARCA (CAE)** ligada a la venta. Es el único "piso" pesado que a VO le falta frente a todos los POS argentinos — **pero solo si el local factura**. Decisión D12. | grande | ⛔ A definir (¿facturan?) |
| **VO-45** | **Estados del pedido + aviso al cliente por WhatsApp** (recibido → en prep → listo/en camino). La apuesta diferencial, pero choca con "la web pública no guarda datos" y con el costo de la API de WhatsApp Business. Decisión D13. | grande | ⛔ A definir (privacidad + API) |

## Fase 2 — Cara pública (el diferencial)

| Ticket | Qué | Esf. | Dep. | Prototipo | Estado |
|---|---|---|---|---|---|
| **VO-14** | Catálogo/menú público: lee productos reales, por rubro, mobile-first. | ~1 día | VO-5 | [P2 menú](docs/benchmark/mockups/diseno-final/publica.html) | ✅ (29/12, `5d23f76`) Lee productos, rubros, adicionales y zonas reales |
| **VO-15** | Armado del pedido: carrito en el cliente, total, envío/retira + zona, datos, hora. | ~1.5 días | VO-14, VO-7 | [P3 carrito](docs/benchmark/mockups/diseno-final/publica-carrito.html) | ✅ (29/12, `5d23f76`) Envío según la zona elegida y mínimo de pedido (solo envío). Se sacó el envío fijo de $1.200 |
| **VO-16** | Envío por WhatsApp: deep link `wa.me`, armado y **sanitizado** del mensaje. | ~0.5 día | VO-15 | [P4 checkout](docs/benchmark/mockups/diseno-final/publica-checkout.html) | ✅ (29/12, `5d23f76`) El mensaje lleva adicionales, zona y costo de envío, y va al WhatsApp guardado en Configuración |
| **VO-17** | Landing: presentación, contacto, cómo pedir. | ~0.5 día | — | [P1 landing](docs/benchmark/mockups/diseno-final/publica-landing.html) | ✅ [8d8703] |

## Fase 3 — Puesta en marcha

| Ticket | Qué | Esf. | Dep. | Estado |
|---|---|---|---|---|
| **VO-18** | Deploy en Railway (app + Postgres, usage limit, migraciones en release). *(Producción: solo con pedido explícito de Erik.)* | ~0.5 día | Fase 1 mín. | ✅ [dd6dfa] Desplegado 23/12: app + Postgres + dominio con HTTPS; `AUTH_SECRET` cargado, migraciones + seed corren en el **pre-deploy command**. Admin funcional. **Falta solo el usage limit (~USD 15-20).** Ver nota de infra. |
| **VO-19** | Instalar la tickeadora en el POS + smoke test de impresión real. *(Hardware; con Gabi.)* | — | VO-11, VO-18 | ⬜ |
| **VO-20** | Carga del catálogo real + **corte del sistema viejo** (métrica 1). | — | todo lo anterior | 🟢 [d16145] **Catálogo real en vivo (23/12):** seed con la carta (94 productos, 10 rubros, 4 adicionales) desplegado; el menú público sirve desde la DB. Precios del Canva tal cual (Erik). Carta en [docs/producto/carta.md](docs/producto/carta.md). *(El **corte del sistema viejo** = aparte, operativo con Gabi.)* |

> **Infra — dominio, DNS y email (23/12/2026, hecho con Erik; para VO-18).**
> - **Dominio:** `somosverdeoliva.com.ar`, registrado en **nic.ar** (alta 23/12/2026, vence 23/12/2027).
> - **DNS → Cloudflare:** cuenta **`erikgastonmartinez@gmail.com`** (hub personal de Erik para Verde
>   Oliva + Estetica Web, **separado de Ucoins/Dexter**; plan **gratuito**). Nameservers delegados en
>   nic.ar: `melissa.ns.cloudflare.com` y `ruben.ns.cloudflare.com`. **Activo** en Cloudflare (23/12/2026).
> - **Email:** `info@somosverdeoliva.com.ar` **creado y activo** vía **Cloudflare Email Routing**
>   (gratis; **reenvía** a `erikgastonmartinez@gmail.com`, solo recibe, no manda — alcanza para crear
>   las cuentas del local). Es la identidad para registrar Railway, Mercado Pago, etc.
> - **Railway (hecho 23/12/2026):** proyecto **`wonderful-gratitude`** (cuenta Railway bajo GitHub
>   **`ErikGaston`**, dueño del repo; plan Trial). Servicios: **verde-oliva** (Next, rama `production`,
>   **auto-deploy on push**) + **Postgres**. `DATABASE_URL` conectada por referencia `${{Postgres.DATABASE_URL}}`.
>   Dominio custom `somosverdeoliva.com.ar`: CNAME `@` → `q2kgopdw.up.railway.app` + TXT `_railway-verify`,
>   ambos en Cloudflare en **Solo DNS** (grey) para que Railway emitiera el cert (ya emitido). **Landing
>   en vivo con HTTPS.** Pendiente para el admin: `AUTH_SECRET`, migraciones (`npm run db:migrate`) y seed
>   (`npm run db:seed`); definir **usage limit (~USD 15-20)**. Si más adelante se quiere proxy/CDN de
>   Cloudflare: pasar a naranja + SSL **Full (strict)** (nunca Flexible → loop).

---

## Camino crítico (lo que recomiendo seguir)

`VO-1 → VO-2 → VO-3 → VO-4 → VO-5 → VO-7 → VO-8 → VO-9 → VO-10 → VO-11`.
Con eso el local ya puede **tomar, gestionar e imprimir pedidos** desde el POS, que es lo que reemplaza
al sistema viejo. Reportes (VO-12) y la cara pública (Fase 2) vienen después. VO-6 y VO-13 se pueden
intercalar cuando convenga; no bloquean el núcleo.
La **ampliación del 21/12 (Fase 1.b, VO-21…VO-28)** se intercala: **VO-21 (rubros) va antes de VO-6**,
que lo necesita; el resto entra después del núcleo o pegado a su ticket base (VO-24/25/26 con pedidos,
VO-27 con productos, VO-28 con reportes).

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

## Detalle por ticket, tal como estaba al 28/12

> **Historial.** Lo que dice "no está terminado" o "pend. VO-1" acá abajo **ya no vale**: ver el bloque
> "▶ Empezá por acá" y las tablas. Se conserva por el detalle de cómo se construyó cada pantalla.

- **VO-14/15/16** — UI de menú + carrito + checkout (con datos del pedido) **hecha con datos de
  muestra**, verificada, **sin enganchar a la DB todavía**. Sesión [6ecea9]. **No está terminado**:
  falta el enganche a la base (necesita VO-1 + productos reales).
- **VO-17** — landing, ✅ hecha por [8d8703]. **Refinada por [ce3654] (23/12, en development):**
  fotos reales del local (recortadas del Instagram @verde.oliva1), logo de la marca en el header,
  2º teléfono de pedidos (351 240-8897), tagline "Casa de comidas…", mapa a la ubicación real y
  logo original de WhatsApp. Logo real (sello "VERDE OLIVA / CASA DE COMIDAS") del archivo que pasó
  Erik. ✅ **`/menu` desktop también hecho (23/12, [ce3654]):** responsivo (grilla de 2 columnas +
  panel de pedido fijo a la derecha + checkout como modal centrado), mobile intacto; header alineado
  con la landing (logo + "Casa de comidas"). Al pasar vino un **fix de build**: `menu/page.tsx` usaba
  `export const dynamic = "force-dynamic"`, incompatible con `cacheComponents` (rompía `next build`);
  reemplazado por `connection()` + límite de `Suspense`. `tsc`/`lint`/`build` ✓, verificado en Chrome
  con datos de muestra (sin DB local).
- **VO-3** — login del admin: UI real (mockup A1) + layout protegido, `tsc`/`lint`/`build` ✓ y
  render verificado en navegador. Sesión [5b6865]. **No está terminado**: el QA funcional (entrar con
  un usuario) necesita VO-1 + seed. (La protección de `/admin` ya existía en `src/proxy.ts`.)
- **VO-4** — shell del admin (rail de navegación táctil + home con stats/accesos/últimos pedidos,
  route group `(panel)/`) + placeholders de las rutas aún no construidas. Datos de muestra, `tsc`/
  `lint`/`build` ✓ y render verificado. Sesión [5b6865]. **No está terminado**: stats/pedidos reales
  necesitan VO-1 + VO-9. Reutiliza `src/lib/dinero.ts` y `fechas.ts`.
- **VO-5** — productos del admin: listado (búsqueda + filtro por rubro) + form de alta/edición/baja
  (A6/A7). ✅ **Persistencia real conectada y verificada end-to-end (28/12, [ce3654]):** capa de datos
  nueva `src/lib/db/productos.ts` + `rubros.ts`, Server Actions con `auth()` adentro de cada una,
  páginas con `connection()`+`Suspense`, revalidación de `/admin/productos` **y** `/menu`. Probado en
  Chrome (alta/edición/baja) contra una base **Neon de dev**, con el menú público reflejando los datos.
  De paso se arregló un bug: la lista no refrescaba tras guardar/borrar (estado local no sincronizado
  con el prop del server). `tsc`/`lint`/`build` ✓. **Es el patrón de capa de datos que copian los
  demás tickets con persistencia en stub.** Reutiliza `src/lib/validaciones/producto.ts` y `dinero.ts`.
- **VO-6** — aumento de precio por rubro (A8): panel + vista previa en vivo del antes→después.
  ✅ **Persistencia real conectada y verificada end-to-end (28/12, [eefc99]):** `aumentarPreciosDeRubro`
  en `db/productos.ts` reusa el dominio puro `aplicarAumento` (mismo cálculo que la previa, redondeo al
  centavo) y actualiza en transacción; Server Action con `auth()`, aplica en vivo (no redirige), limpia
  el valor y revalida `/admin/productos` + `/menu`. Probado en Chrome (+10% a Lomos → 6 productos
  subidos, confirmado en la lista) contra Neon-dev. `tsc`/`lint`/`build` ✓ (0/0), 175 tests. **Patrón
  VO-5.** Reutiliza `src/lib/precios/aumento.ts`.
- **VO-7** — zonas de envío del admin (A9): listado + form de alta/edición/baja. ✅ **Persistencia
  real conectada y verificada end-to-end (28/12, [ce3654]):** capa de datos `src/lib/db/zonas.ts`,
  Server Actions con `auth()` adentro, páginas con `connection()`+`Suspense`, revalidación de
  `/admin/zonas`. La baja **bloquea** si la zona tiene pedidos (preserva el historial; se desactiva en
  vez de borrar). Probado en Chrome (alta/edición/baja con refresco en vivo) contra la base Neon de
  dev. `tsc`/`lint`/`build` ✓ (0/0). **Patrón VO-5.** Reutiliza `src/lib/validaciones/zona.ts` y `dinero.ts`.
- **VO-13** — usuarios/staff del admin: lista + form de alta/edición/baja, ítem "Usuarios" en el
  rail **solo para rol admin**. ✅ **Persistencia real conectada y verificada end-to-end (28/12,
  [ce3654]):** capa de datos `src/lib/db/usuarios.ts` (**nunca expone el hash**), Server Actions con
  `auth()` + **chequeo de rol admin** adentro de cada una, **contraseña hasheada con bcrypt** (opcional
  en edición: en blanco no la cambia), email único (error de campo si se repite), páginas con
  `connection()`+`Suspense` + guard de rol a nivel página. Guardas de negocio: **no borrarse a sí
  mismo, no borrar ni degradar al último admin**. Probado en Chrome (alta/edición/baja + las tres
  guardas + email duplicado) contra la base Neon de dev. `tsc`/`lint`/`build` ✓ (0/0). **Patrón VO-5.**
  Reutiliza `src/lib/validaciones/usuario.ts`.
- **VO-12** — reportes de ventas del admin (A10): rango de fechas + atajos (Hoy/Este mes/Mes
  pasado), totales (total vendido, pedidos, ticket promedio), barras por día y tabla del período.
  Datos de muestra, `tsc`/`lint`/`build` ✓ (0/0), 67 tests. Sesión [8d8703]. **No está terminado**:
  datos reales pend. VO-1/VO-9; export en stub. Reutiliza `src/lib/reportes/ventas.ts` y `fechas.ts`
  (con `diaCordoba` nuevo).
- **VO-23** — horarios + aviso "cerrado" en la cara pública: dominio `src/lib/horarios.ts`
  (`estadoDeAtencion` en zona Córdoba, maneja tramos que cruzan medianoche) + banner **no bloqueante**
  en landing/menú + badge "Abierto/Cerrado" **calculado** (antes booleano fijo). Horarios como dato
  estructurado en `config-local.ts`. ✅ **Editor admin de los 7 días en `/admin/configuracion` hecho
  y pusheado a development (28/12, [3e2440], `500f576`):** `tsc`/`lint` ✓, 163 tests, build ✓,
  verificado en Chrome. Banner + badge verificados en Chrome. Persiste con VO-1 como el resto.
  Reutiliza `fechas.ts`.
- **VO-8** — tomar pedido (A3): grilla de productos + carrito con `-/+`, origen, envío/retira +
  zona, datos del cliente, totales en vivo; `cerrarPedido` **recalcula el total en el servidor**.
  Datos de muestra, `tsc`/`lint`/`build` ✓ y **verificado en Chrome** (ruta de prueba descartable).
  Sesión [5b6865]. **No está terminado**: persistir e imprimir (VO-1 + VO-11). Reutiliza
  `src/lib/pedidos` y `pedidoInputSchema`.
- **VO-9** — pedidos: lista + detalle (A4/A5), **read-only**: tabla con búsqueda + filtros
  (estado, entrega, origen) y detalle con líneas, totales y stepper de estado. Datos de muestra,
  `tsc`/`lint`/`build` ✓ y **verificado en Chrome** (lista, filtros, detalle y rama cancelado).
  Sesión [5b6865]. **No está terminado**: imprimir (VO-11) y datos reales (VO-1). Reutiliza
  `src/lib/pedidos/estado.ts`, `dinero.ts` y `fechas.ts`.
- **VO-10** — pedidos: ciclo de vida en el detalle (A5): avanzar estado (marcar listo/entregado,
  valida la transición), cancelar (confirmación inline), eliminar (solo admin + pedidos finales) y
  **editar** (ruta `/admin/pedidos/[id]/editar` que reusa la pantalla de tomar pedido precargada).
  Datos de muestra, `tsc`/`lint`/`build` ✓ (0/0) y **verificado en Chrome**. Sesión [5b6865]. **No
  está terminado**: persistir e imprimir (VO-1 + VO-11). Reutiliza `src/lib/pedidos/estado.ts` y
  la pantalla `TomarPedido` (VO-8).
- **VO-24** — pago en el pedido: forma de pago (efectivo/transferencia/tarjeta), **vuelto** en
  efectivo y **ajuste manual (descuento/recargo) solo admin** (oculto al operador y forzado a 0 en
  el servidor). Dominio aditivo (`calculo`/`armado`/`validaciones` + tests), enum + 4 columnas en el
  schema con **migración borrador** (`drizzle/0001`, no aplicada). `tsc`/`lint`/`build` ✓ (0/0, 21
  tests) y **verificado en Chrome**. Sesión [5b6865]. **No está terminado**: persistir e imprimir el
  pago (VO-1 + VO-11). Primer ticket de la ampliación Fase 1.b; pasó por `/feature` con Gate 1.
- **VO-25** — ciclo del pedido ampliado: estado **`en_camino`** (paso opcional solo para envíos; el
  que retira lo saltea), **responsable** (quién tomó / quién canceló) y **timestamps** por transición
  (para medir tiempos). `estado.ts` con bifurcación envío/retira (retrocompat), enum + 6 columnas en
  el schema con **migración borrador** (`drizzle/0002`). `tsc`/`lint`/`build` ✓ (0/0), suite 98 tests,
  **verificado en Chrome**. Sesión [5b6865]. **No está terminado**: persistir (VO-1). `/feature` + Gate 1.
- **VO-28** — reportes ampliados: sobre la pantalla de reportes (VO-12) suma **% cancelados** (4ª
  tarjeta), **horas pico** (pedidos por hora del día), **top de productos** (por cantidad) y un
  desglose con selector **Rubro / Origen / Zona** (zona = solo envíos). Lógica pura nueva en
  `reportes/ventas.ts` + `horaCordoba` en `fechas.ts`, **no toca el schema** (lee datos que ya
  existen). `tsc`/`lint`/`build` ✓ (0/0), suite 106 tests, **verificado en Chrome**. De paso se
  arregló un bug pre-existente de VO-12 (las barras de "Ventas por día" no renderizaban). Sesión
  [5b6865]. **No está terminado**: export real (VO-1). `/feature` + Gate 1.
- **VO-26** — libreta de clientes: al tomar el pedido, escribir el **teléfono** autocompleta nombre
  y dirección si el cliente ya pidió antes (nota "cliente conocido"; chip "usar sus datos" que no
  pisa lo cargado). Dominio puro `src/lib/clientes/libreta.ts` (deriva la libreta de pedidos pasados,
  **sin tabla `clientes` ni schema**) + inputs de cliente controlados en tomar-pedido. `tsc`/`lint`/
  `build` ✓ (0/0), 111 tests, **verificado en Chrome**. Sesión [5b6865]. **No está terminado**: datos
  reales (VO-1). `/feature` + Gate 1. Carpeta `018-libreta-clientes`.
- **VO-22** — configuración del local: pantalla admin `/admin/configuracion` (form de fila única:
  nombre, WhatsApp destino, dirección, mínimo de pedido solo-envío, toggle "cerrado hoy"). Sin
  mockup, diseñada con los patrones admin. Datos de muestra, `tsc`/`lint`/`build` ✓ (0/0), 73 tests.
  Sesión [8d8703]. **No está terminado**: persistencia en **stub** hasta VO-1. El link del rail ya
  está (lo agregó [a18b1f] junto con VO-21). Destraba VO-16 (nº WhatsApp) y VO-23 (cerrado). Dominio
  nuevo: `src/lib/validaciones/config.ts` (+test).
- **VO-21** — rubros como entidad: `rubros` (ordenables, `activo`) + `productos.rubroId`/`posicion`,
  reemplazando el `categoria` de texto libre. **ABM `/admin/rubros`** (crear, renombrar, reordenar ↑/↓,
  activar/desactivar, borrar bloqueado si tiene productos). Dominio puro `src/lib/rubros/rubros.ts`
  (orden/visibles/reordenar) + `validaciones/rubro.ts`. Migraciones **0005/0006 borrador**. Enganchó
  todos los consumidores admin (productos, aumento por rubro, solapas del POS). El menú público y
  reportes quedaron sin tocar (desacoplados del schema). Sumó al rail "Rubros" + "Empleados" (VO-29).
  `tsc`/`lint`/`build` ✓ (0/0), 138 tests, **verificado en Chrome**. Sesión [a18b1f]. **No está
  terminado**: persistir (VO-1). El follow-up de **reordenar productos dentro del rubro ya está**
  (↑/↓ en la lista de productos, dominio `src/lib/productos/orden.ts` +5 tests; verificado en Chrome).
  Carpeta `020-rubros-entidad`.
- **VO-29/30/31 (RRHH, Fase 1.c)** — control horario de empleados: ABM `/admin/empleados` (VO-29),
  kiosco de fichaje `/fichaje` **fuera de `/admin`** con PIN por empleado (VO-30), reporte de horas
  mensual `/admin/horas` con total + detalle por día y export a Excel en stub (VO-31). Dominio nuevo
  `src/lib/rrhh/` (`derivarJornadas` + `reporteDeHoras`, maneja turnos que cruzan medianoche) con
  tests; tabla `fichajes` + migración **0007 borrador**. `tsc`/`lint`/`build` ✓ (0/0, 175 tests).
  Sesión [ce3654]. ✅ **VO-29 (empleados) y VO-30 (fichaje) persisten + verificados en Chrome (28/12,
  [eefc99]):** VO-29 con bcrypt en el PIN y baja bloqueada si tiene fichajes; VO-30 verifica el PIN con
  `bcrypt.compare`, el servidor decide entrada/salida por la última marca, y hay rate-limit (5 fallos →
  bloqueo 1 min). **VO-31 ✅:** `/admin/horas` lee los fichajes reales (`marcasDelMes` + `reporteDeHoras`)
  con navegación de mes por URL, y el **export `.xlsx` real** (exceljs) sale de un route handler
  `/admin/horas/export` con `auth()`+rol admin. **Con esto la Fase 1.c (RRHH) queda cerrada.** Carpetas
  `019`/`021`/`022`. (Neon-dev quedó limpio: se borró el empleado de prueba "Gabi" y sus fichajes.)

## Registro de cambios de prioridad

- **2026-12-18** — Se crea `PRIORIDAD.md` con el backlog inicial del MVP (VO-1 … VO-20), orden
  admin-primero, a partir de la documentación de `docs/`.
- **2026-12-18** — Terminados los mockups del diseño final de las 14 pantallas (ver ✅ Hecho).
  Quedan como referencia visual para la fase UX de los tickets de desarrollo.
- **2026-12-21** — Se agrega la columna **Prototipo** a los tickets y al mapa de pantallas, atando cada
  pantalla a su mockup aprobado de `diseno-final/`, para que ninguna sesión rediseñe lo ya decidido.
- **2026-12-21** — **Ampliación de alcance** (análisis por módulos + benchmark): se agregan VO-21…VO-28
  (Fase 1.b) — configuración del local, horarios, rubros como entidad, formas de pago + vuelto,
  descuentos/recargos, usuario responsable + `en_camino` + timestamps, libreta de clientes, adicionales
  con precio y reportes ampliados. ~6-8 días extra. Decisiones de Erik en `docs/producto/modulos.md`.
- **2026-12-21** — **Control horario / fichaje de empleados** (pedido de los dueños, estilo Humand):
  Fase 1.c, VO-29…VO-31 (empleados, fichaje, reporte de horas mensual para liquidación).
  Dominio nuevo (RRHH). ~2-3 días. Módulo 11 en `docs/producto/modulos.md`.
- **2026-12-21** — **Revisión de benchmark por módulos**, decisiones D1…D9 de Erik (doc en
  `docs/benchmark/2026-12-21-revision-por-modulos.md`): mínimo de pedido y "cerrado hoy" (VO-22),
  permisos del `operador`, aviso sonoro (VO-32 nuevo), adicionales **lista global** (VO-27), horas
  pico (VO-28), **PIN en el fichaje** (VO-29/30), liquidación por total mensual + export a **Excel**
  (VO-31). Precisiones, no cambian el alcance ya aprobado.
- **2026-12-21** — **Coordinación entre sesiones**: se agrega el bloque "▶ Empezá por acá" + reglas
  (marcar 🟡 al tomar un ticket, no dejar cambios huérfanos), reforzadas en la regla `04-prioridad.md`.
  Reconciliado el estado real: la **cara pública (VO-14/15/16)** la adelantó la sesión [6ecea9] con
  **datos de muestra, sin enganche a la DB** (Erik dio OK a commitearla a `development`); VO-17 en curso
  por [8d8703]. Siguen **sin terminar** hasta engancharse a datos reales (post VO-1).
- **2026-12-28** — **VO-1 local + VO-5 persistencia** [ce3654]: se montó el entorno local ejecutable
  (base **Neon de dev** `verde-oliva-dev`, migraciones + seed) y se conectó la **persistencia real del
  ABM de productos** (capa de datos `src/lib/db/productos.ts`+`rubros.ts`, Server Actions con `auth()`,
  `connection()`+`Suspense`, revalidación de `/admin/productos` y `/menu`). Verificado end-to-end en
  Chrome (alta/edición/baja + menú público). Arreglado un bug de la lista que no refrescaba tras
  guardar/borrar (estado local no sincronizado con el prop del server). **VO-5 es el patrón de capa de
  datos** que replican los tickets con persistencia en stub (VO-6/7/8/9/10/13/22/24/25/27/28/29-31).
- **2026-12-28** — **VO-7 (zonas) + VO-13 (usuarios) persistencia** [ce3654]: se conectó la
  persistencia real de los dos ABM siguiendo el patrón VO-5. **Zonas** (`src/lib/db/zonas.ts`): la baja
  bloquea si la zona tiene pedidos asociados (preserva historial). **Usuarios** (`src/lib/db/usuarios.ts`,
  sin exponer el hash): `auth()` + rol admin dentro de cada action, contraseña con **bcrypt** (opcional
  en edición), email único con error de campo, y guardas de **no borrarse a sí mismo ni al último admin**.
  Dos bugs de implementación encontrados y arreglados en el testeo: el chequeo de "soy yo mismo" usaba
  `session.user.id` (no poblado — el callback solo expone `rol`), se cambió a comparar por email; y la
  detección de email duplicado no cachaba el `23505` porque Drizzle lo envuelve en `.cause`. Ambos
  tickets verificados end-to-end en Chrome contra la base Neon de dev; `tsc`/`lint`/`build` ✓.
- **2026-12-28** — **VO-23 ✅** [3e2440]: editor admin de los 7 días de horarios en `/admin/configuracion`
  terminado y pusheado a development (`500f576`). Sale de "en curso".
- **2026-12-28** — **VO-27: menú público DIFERIDO a VO-14** (decisión de Erik): la parte admin
  ([ce3654]) queda hecha; el menú público de adicionales no se hace ahora porque obliga a reescribir el
  carrito sobre datos de muestra — se arma una sola vez, fiel, cuando el menú público lea datos reales.
- **2026-12-28** — **CI de GitHub Actions** [ce3654]: se agrega `.github/workflows/ci.yml` que corre
  `tsc` + `lint` + `test` + `build` en los push a `development` y en los PR a `production`/`development`.
  Cubre el hueco: Railway solo type-chequea y buildea en el deploy, no corre los tests ni el lint.
  **Fix (`9416bfb`):** el `tsc` rompía en CI (`Cannot find name 'LayoutProps'`) porque los tipos de
  rutas que genera Next (`.next/types`) no existen en un checkout limpio; se agrega `npx next typegen`
  antes del type check.
- **2026-12-28** — **VO-11 ✅ (slice de contenido)** [8d8703], `2d6fdf8`: módulo puro `ticket.ts`
  (comanda + comprobante, 40 col) + botón Imprimir + vista previa en el detalle del pedido. El
  transporte/hardware real de impresión queda en **VO-19** (con Gabi e impresora real). Sale de "en curso".
- **2026-12-28** — **VO-8 + VO-9 ✅** [3e2440], `545158e`: persistencia real de pedidos (patrón VO-5).
  `db/pedidos.ts` (`crearPedido` transaccional con envío + total calculado en el servidor;
  `listarPedidos`/`obtenerPedido` relacionales) + `db/adicionales.ts` (lectura); pages de tomar/lista/
  detalle/editar con `connection()`+`Suspense`. Verificado round-trip contra Neon-dev y en Chrome.
  **VO-10 sigue 🟡 [3e2440]** (estado/editar/cancelar). **Dato de dev:** la tabla `zonas_envio` está
  **vacía** en la base Neon de dev (el seed no siembra zonas), así que el camino de **envío** necesita
  cargar zonas por el ABM (VO-7) antes de probarse; el round-trip de VO-8 se verificó con **retira**.
- **2026-12-28** — **VO-10 ✅** [3e2440], `926d3bf`: cierra el ciclo de pedidos persistido
  (tomar → listar → ver → imprimir → editar → avanzar estado con timestamps → cancelar → eliminar).
  Mutaciones en `db/pedidos.ts` + 4 Server Actions con `auth`, re-lectura del estado real de la base y
  guardas puras. `usuario_id`/`cancelado_por` quedan null (pend. VO-25). **VO-6 (aumento por rubro)
  tomado por [eefc99]** para conectar su persistencia con el patrón VO-5.
- **2026-12-28** — **VO-6 ✅** [eefc99]: persistencia del aumento de precio por rubro (patrón VO-5).
  `aumentarPreciosDeRubro` en `db/productos.ts` reusa el dominio puro `aplicarAumento` (con test) para
  que el precio guardado sea idéntico al de la vista previa, y actualiza en transacción (suben todos o
  ninguno). La Server Action `aplicarAumentoARubro` dejó de ser stub: `auth()` adentro, arma el `Aumento`,
  persiste, revalida `/admin/productos` + `/menu` y vuelve con el resumen (no redirige). El estado
  `pendiente` del resultado pasó a `aplicado`; la pantalla limpia el valor tras aplicar (patrón "ajustar
  en render", sin setState en useEffect). La página de aumento lee datos reales con `connection()`+
  `Suspense`. Verificado en Chrome: +10% a Lomos subió los 6 productos y se confirmó en la lista, contra
  la base Neon de dev. `tsc`/`lint`/`build` ✓ (0/0), 175 tests.
- **2026-12-28** — **VO-25 ✅** [3e2440], `35fc0b5`: responsable del pedido persistido (usuario_id al
  crear, cancelado_por al cancelar), resuelto por email de la sesión (`obtenerUsuarioIdPorEmail`, mismo
  criterio que VO-13 porque `session.user.id` no está poblado); lista y detalle muestran responsable y
  `canceladoPorNombre` con join a usuarios. `en_camino` + timestamps ya habían quedado en VO-10. **VO-29
  (empleados) tomado por [eefc99]** para conectar su persistencia con el patrón VO-13.
- **2026-12-28** — **VO-24 ✅ (sin código)** [3e2440]: la persistencia de la forma de pago ya caía de
  VO-8/10 (los 4 campos `formaPago`/`pagaConCentavos`/`descuentoCentavos`/`recargoCentavos` + total con
  ajuste salen de `camposPedido`; `leerPago` fuerza descuento/recargo a 0 para no-admin). Verificado
  end-to-end contra Neon-dev. UI+dominio por [5b6865] (Gate 1 22/12). **VO-26 (libreta) tomado por [3e2440].**
- **2026-12-28** — **VO-29 ✅** [eefc99]: persistencia del ABM de empleados (patrón VO-13). Capa nueva
  `src/lib/db/empleados.ts` (**nunca expone `pinHash`**; `listarEmpleados`/`obtenerEmpleado` con left join
  a usuarios para el nombre vinculado), Server Actions con `auth()` + **rol admin** adentro, **PIN de 4
  dígitos hasheado con bcrypt** (opcional en edición: en blanco no lo cambia), baja **bloqueada si el
  empleado tiene fichajes** (preserva el historial de liquidación; se desactiva en vez de borrar). Páginas
  con `connection()`+`Suspense`, leyendo usuarios reales con `listarUsuarios()`. Se eliminó `USUARIOS_MUESTRA`
  (ya sin importadores). Verificado end-to-end en Chrome contra Neon-dev (alta con PIN + link a usuario,
  lista con join, edición sin tocar el PIN, baja). `tsc`/`lint`/`build` ✓ (0/0), 175 tests.
- **2026-12-28** — **Hallazgo (pre-existente, patrón de forms admin):** al editar un registro, volver a la
  lista y **reabrir el mismo form de edición**, el input muestra el valor **viejo** (el header del server sí
  sale fresco). Es el Router Cache del cliente + `defaultValue` de inputs no-controlados que React no resetea
  al reusar el componente. **Afecta a todos los ABM del admin** (productos, usuarios, zonas, empleados), no
  es de VO-29. Riesgo: guardar sobre el form viejo revertiría. La base siempre queda bien (se confirma con
  F5). **Pend.: fix uniforme** (keyear el form para forzar remount, o ajustar el caché) — ver con Erik.
  **28/12: Erik eligió seguir con RRHH (VO-30/31) y dejar este fix para después.**
- **2026-12-28** — **VO-26 ✅** [3e2440]: libreta de clientes derivada de pedidos reales
  (`listarClientesLibreta()` + dominio `armarLibreta`), cableada en tomar/editar pedido; se borró
  `_libreta-muestra.ts`. Con esto el peer cierra su lane de pedidos (VO-8/9/10/11/24/25/26, todos
  persistidos y verificados). Commit 5a0b4f5.
- **2026-12-28** — **VO-30 ✅** [eefc99]: persistencia del fichaje (kiosco público `/fichaje`, sin
  login). Capa nueva `src/lib/db/fichajes.ts`: estado del kiosco = empleados activos + su última marca
  vía `DISTINCT ON` (no trae el histórico), lectura del `pinHash` **solo** para verificar (nunca sale
  del server), e inserción de la marca. Server Action con tres defensas, porque el kiosco no tiene
  sesión: (1) **PIN con `bcrypt.compare`**; (2) el **tipo lo decide el servidor** por la última marca
  real, no el cliente (se sacó el input oculto `tipo`); (3) **rate-limit** en memoria por empleado (5
  fallos → bloqueo 1 min) y **un solo mensaje de error** para no filtrar qué falló. `page.tsx` con
  `connection()`+`Suspense` leyendo datos reales; se borró `fichaje/_datos-muestra.ts` (muerto).
  Verificado end-to-end en Chrome contra Neon-dev: alta de "Gabi", entrada → relee "Marcar salida" →
  salida, PIN incorrecto → error genérico, 5 fallos → bloqueo. `tsc`/`lint`/`build` ✓ (0/0), 175 tests.
- **2026-12-28** — **VO-31 parte (a) 🟡→✅ (reporte)** [eefc99]: `/admin/horas` dejó los datos de muestra
  y lee los fichajes reales. `marcasDelMes(anio, mes)` en `db/fichajes.ts` (rango UTC del mes de Córdoba)
  → `reporteDeHoras` (dominio [ce3654]) calculado **en el servidor**. La navegación de mes pasó de estado
  de cliente a **URL (`?anio&mes`)**: antes el panel recalculaba sobre un prop de un solo mes, así que con
  datos reales solo andaba ese mes; ahora cada mes lee sus propias marcas server-side y queda enlazable.
  Al reporte entran los activos y cualquiera con marcas en el mes (un baja con horas igual se liquida).
  Se borraron `horas/_datos-muestra.ts` y el array/función muertos de `empleados/_datos-muestra.ts` (queda
  solo el tipo `EmpleadoMuestra`). Verificado en Chrome (Gabi, 28/12, detalle 18:40–18:41; Nov → vacío).
  **Falta parte (b): export `.xlsx`** — pendiente la decisión de dependencia (exceljs vs CSV). `tsc`/`lint`/`build` ✓ (0/0), 175 tests.
- **2026-12-28** — **VO-31 parte (b) ✅ (export `.xlsx`)** [eefc99]: Erik eligió **exceljs** (xlsx real,
  no CSV). Se agregó la dependencia `exceljs` (corre solo en el servidor, no pesa en la POS). El export
  es un **route handler** `GET /admin/horas/export?anio&mes` que verifica `auth()`+rol admin adentro
  (un endpoint de admin sin chequeo es alcanzable directo), arma el reporte y devuelve un `.xlsx` con dos
  hojas (Resumen por empleado + Detalle por jornada) y `Content-Disposition: attachment`. En el panel el
  botón pasó a ser un `<a download>` directo (se sacó la Server Action stub `horas/acciones.ts` y su
  bloque de estado). Verificado en Chrome: la descarga da 200, mime `spreadsheetml`, firma ZIP `PK`.
  **Con VO-31 cierra la Fase 1.c (RRHH): VO-29/30/31 persistidos y verificados.** `tsc`/`lint`/`build` ✓
  (0/0), 175 tests.
- **2026-12-29** — **VO-33 🟡 (admin en el celular)**: pedido de Erik ("todo el formato mobile, porque no
  se ve bien el admin"). Se agregó la variante de Tailwind `celular:` en `globals.css` (menos de 1024 px,
  solo `screen` para no afectar la impresión del ticket) y se aplicó a todas las pantallas del panel: el
  rail pasa a una barra con menú (`<dialog>` nativo), las tablas a tarjetas, los forms a una columna, y
  **tomar pedido** alterna entre productos y pedido con una barra fija. En la POS las clases son las
  mismas. Sin cambios de datos ni de Server Actions. `tsc`/`lint`/`build` ✓ (0/0), 175 tests; cada
  pantalla renderizada con datos de muestra y anchos de texto medidos a 320/360/390 px. **Falta la
  verificación visual en un celular o en Chrome.**
- **2026-12-29** — **Pendientes de conexión a datos reales, cerrados** (pedido de Erik: "hacelo a todo"),
  directo en `development`, un commit por tema:
  - **Zona de los pedidos** (`2680d1f`): la lista y el detalle mostraban la zona de unos datos de muestra;
    ahora sale la del pedido.
  - **Inicio y Reportes** (`81e83af`), **Rubros** (`8e4899f`), **Configuración y horarios** (`09e0409`),
    **Adicionales** (`77b8c2a`, menú público `24c9f97`), **lista que se actualiza y suena** (`a73aa8d`),
    **envío por zona y mínimo en el menú público** (`5d23f76`).
  - **De la revisión final:** un pedido con un producto renombrado o borrado ya se puede editar
    (`0c79f60`; antes daba "No se pudieron guardar los cambios"); las zonas se activan y desactivan desde la
    lista (`4903ec6`); el aviso sonoro dice cuándo el navegador no lo deja sonar (`da43c53`).
  - **Cómo se probó:** `tsc`/`lint`/`build` ✓, 199 tests, CI ✓, y cada pantalla con la app corriendo contra
    una base local descartable (alta, edición, errores, baja y permisos). **No se vio en un navegador ni en un
    celular reales, ni se oyó el sonido.**
  - Los forms que al reabrirse mostraban el valor viejo (decisión del 28/12 de dejarlo para después) se
    corrigieron el mismo 29/12, en la revisión de React de abajo.
- **2026-12-29** — **Revisión de React y skeletons** (pedido de Erik: "tenemos bien el skeleton loader en
  todo? Revisemos la doc de react que lo usemos todo bien"), contra la documentación de Next 16.5.3 y React
  19.3.1, directo en `development`, un commit por tema:
  - **Fichaje** (`f776319`): el PIN y el resultado de un empleado ya no le quedan a la vista al siguiente.
  - **Datos viejos al reabrir**: editar un pedido, producto, empleado o usuario recién guardado mostraba los
    datos de antes, y volver a guardar pisaba el cambio. Es el hallazgo del 28/12: se resolvió con una `key`
    que sale de los datos del registro.
  - **Aumento por rubro**: después de aplicar un aumento, la lista volvía a mostrar el primer rubro mientras el
    formulario seguía con el elegido, así que el siguiente aumento podía ir a un rubro distinto del que se veía.
    Lo mismo con la zona al tomar un pedido si faltaba un dato. Es un comportamiento de React (vacía el form al
    terminar la acción); se cancela con `src/lib/formulario.ts`.
  - **Lo escrito ya no se borra** cuando un guardado falla: productos, empleados, usuarios, zonas y la nota del
    pedido.
  - **Pantallas de error**: si fallaba una lectura desaparecía todo el panel y salía un texto en inglés. Ahora hay
    `error.tsx` (panel y público), `global-error.tsx` y `not-found.tsx`, en castellano, con "Probar de nuevo" y
    sin perder el menú del panel.
  - **Skeletons en el panel**: todas las pantallas decían "Cargando…" en el medio y tapaban el título y los
    botones. Ahora el menú, el título y los botones se ven enseguida y en lugar de los datos va la forma de cada
    pantalla (`(panel)/_components/esqueletos.tsx`). El menú ya no espera a la sesión, y al cambiar de mes en Horas
    la flecha avisa que está cargando.
  - **Cara pública y fichaje**: skeleton en el menú y en el kiosco. "Abierto" o "Cerrado" ya viene en la página, en
    vez de aparecer después y correr todo para abajo. El menú hace sus cinco consultas juntas, no de a una.
  - **Avisos de espera**: guardar una zona o un adicional, eliminar desde un form, salir y confirmar un fichaje
    dicen que están trabajando. Los errores de Zonas, Adicionales y Configuración se anuncian a los lectores de
    pantalla, como en los demás forms.
  - **Ids de los forms** con `useId`: Next deja guardadas en la página las últimas pantallas visitadas y se
    repetían (`nombre`, `form-producto`…). No fallaba; es preventivo.
  - **Cómo se probó:** `tsc`/`lint`/`build` ✓, 202 tests, y la app corriendo contra una base local descartable,
    manejada por script (altas, ediciones, errores, bajas, fichaje, navegación con la base demorada y con usuario
    operador). **No se vio en un navegador real**: falta mirar en un celular y en la POS que nada salte cuando
    llegan los datos.
- **2026-12-30** — **Logo clickeable al inicio** (`0bd3752`) + **logo sin fondo agregado** (`0f3246a`): el logo
  de la landing (público) lleva a `/` y el del rail del admin a `/admin`; se sumó `logo-verdeoliva-sinfondo.png`
  (sin usar todavía). Directo en `development`.
- **2026-12-30** — **Benchmark + Fase 1.d**: se relevó cómo lo resuelven los demás (gestión gastronómica AR:
  **Fudo** fu.do, **Maxirest** maxirest.helpjuice.com, **Bistrosoft**, **YoFacturo** yo-facturo.com, **bcnsoft**;
  pedido online: **Whapido/ex-Pedix** whapido.app, **PedidosYa**, **catálogo de WhatsApp**, **Mercado Pago
  Delivery**, **Wix Restaurants**, investigación UX de **Baymard**; todo consultado 2026-12-30). De ahí salió la
  **Fase 1.d** (arriba). Erik eligió: **hacer los 3 rápidos** (VO-36 nota por ítem, VO-37 confirmación del envío,
  VO-38 repetir último pedido), **documentar los de valor medio** (VO-39…43) para hacerlos por prioridad, y dejar
  los **grandes como decisión** (VO-44 facturación ARCA, VO-45 estados+aviso al cliente → D12/D13 en decisiones).
  Al revisar el código se encontró que **la descripción de producto ya estaba hecha** end-to-end (no se rehace).
- **2026-12-30** — **VO-36/37/38 ✅** [3e2440], `788061f`: construidas las 3 mejoras de la Fase 1.d en el menú
  público — **nota por ítem** (viaja bajo su ítem en el mensaje de WhatsApp), **confirmación del envío** ("abrí
  WhatsApp y apretá Enviar" + reabrir el link) y **repetir último pedido** (se guarda en el navegador, sin base ni
  datos personales; rearma con los precios de hoy). `src/lib/ultimo-pedido.ts` nuevo + cambios en `carrito.ts`/
  `whatsapp.ts`/`menu-publico.tsx`. Verificadas end-to-end en Chrome contra Neon-dev. `tsc`/`lint`/`build` ✓ (0/0),
  218 tests (+6). Pusheadas a `development`. **Falta** solo verlas en un celular real, como el resto de la cara pública.
- **2026-12-30** — **Deploy a `production` (Erik)**: Erik publicó a producción VO-36/37/38 + el logo clickeable; el
  tip de `production` quedó en `788061f`. **Sentry** (integrado después por otra sesión, `05adcae`/`ff06b24`) quedó
  solo en `development` — su publicación a `production` sigue pendiente de decisión de Erik (deploy + cargar
  `NEXT_PUBLIC_SENTRY_DSN` en Railway).
- **2026-12-31** — **Sentry activo en producción**: se verificó que el código de Sentry ya estaba en `production`
  (entró en el **PR #38** del 30/12, tip `955e552`), pero estaba apagado por falta de la env var. Se cargó
  `NEXT_PUBLIC_SENTRY_DSN` en Railway (servicio verde-oliva) y el redeploy (sin corte) lo dejó capturando errores
  reales. Corrige la nota del 30/12 que lo daba como «solo en `development`».
- **2026-12-31** — **VO-46 ✅ (rate limiting por defecto)** [3e2440]: pedido de Erik ("rate limit por defecto en
  todos los endpoints… para que no nos pisoteen"). Dos capas: (1) **límite general por IP** en `proxy.ts` (el
  antes-middleware de Next 16), 120 req/min → 429, sobre todas las rutas menos los assets estáticos; (2) **freno de
  fuerza bruta en el login** en `authorize()` de `auth.ts` (5 fallos/IP → bloqueo 1 min), que cubre el formulario y
  un POST directo al endpoint de Auth.js, con mensaje "Demasiados intentos" en la Server Action. Limitador puro y
  testeado en `src/lib/seguridad/` (`limite-intentos.ts` + `ip.ts`, +11 tests). La lógica de protección de /admin
  que estaba en el callback `authorized` de `auth.config.ts` pasó al proxy (un solo lugar). **Antes el login no
  tenía ningún límite de intentos.** Es en memoria, por proceso (una instancia en Railway Hobby; se reinicia en
  deploy); distribuido necesitaría Redis/Upstash (mandaría IPs afuera, no se justifica para un local). Verificado
  en Chrome: menú público carga normal, 5 logins fallidos → bloqueo. `tsc`/`lint`/`build` ✓ (0/0), 229 tests.
  Publicado a `production` (tip `32b6be2`).
- **2026-12-31** — **VO-47 ✅ (headers de seguridad)** [3e2440]: tras VO-46, Erik preguntó si quedaban temas de
  seguridad del mismo tipo. Auditoría: la autorización (cada Server Action admin verifica `auth()`+rol), las
  consultas parametrizadas (Drizzle), el hashing (bcrypt), el webhook de Sentry (firma HMAC) y los secretos
  (solo server) estaban bien; el único hueco real era que el sitio no mandaba **ningún header de seguridad**. Se
  agregó `async headers()` en `next.config.ts` con CSP `frame-ancestors 'none'` + `X-Frame-Options: DENY`
  (clickjacking sobre todo el sitio, login incluido), `X-Content-Type-Options`, `Referrer-Policy`,
  `Strict-Transport-Security` (1 año, `includeSubDomains`, sin preload) y `Permissions-Policy`. No se puso CSP de
  `script-src`/`connect-src` (necesita nonces por los scripts inline de Next + el cliente de Sentry; pieza
  aparte). `npm audit`: 2 high por `unzipper` (Zip Slip) son transitivas de `exceljs` y **no alcanzables** (solo
  escribimos xlsx, nunca leemos/descomprimimos). `tsc`/`lint`/`build` ✓ (0/0); verificado con `curl` (6 headers
  en `/`, `/admin/login`, `/menu` y API; nada roto). **Falta publicar a `production`.**
- **2026-12-31** — **Webhook Sentry → Telegram ✅** [904ee0]: los **errores nuevos** de Sentry ahora avisan al
  instante al Telegram de Erik (bot `verdeoliva_bot`, "Verde Oliva Alertas"), sin depender del mail. En el free
  plan de Sentry Slack/Discord son de pago, así que se hizo con un **webhook propio**: Route Handler
  `src/app/api/alertas/sentry/route.ts` + lógica pura con tests `src/lib/alertas-telegram.ts` (valida la **firma
  HMAC-SHA256** del webhook, filtra `sentry-hook-resource: issue`, arma el mensaje en texto plano y lo manda con
  el Bot API; solo reenvía `action: created`). Código pusheado a `development` (`a46e054`) y a `production` (PR
  #39). En Sentry se creó la Internal Integration **"Alertas Telegram"** (Issue&Event: Read, suscrita a
  `issue.created`); en Railway se cargaron `SENTRY_WEBHOOK_SECRET`, `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`.
  **Verificado end-to-end en producción:** un error de prueba generó el issue `VERDE-OLIVA-3` y el aviso llegó al
  Telegram; los 3 issues de prueba se resolvieron en Sentry. Nota: el bot solo puede escribir si el usuario inició
  el chat con `/start` (fue el único escollo del smoke test). Detalle en
  [infraestructura-y-seguridad.md](docs/tecnico/infraestructura-y-seguridad.md) §6.
