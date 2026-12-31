# Deuda técnica y riesgos

> **Última revisión:** 2026-12-31

Este documento tiene dos partes:

1. **Puntos abiertos y riesgos del sistema nuevo** — lo que falta decidir o vigilar.
2. **Lecciones del legacy** — qué estaba roto/frágil en el sistema viejo y por qué **no** repetirlo.

El detalle de dónde aparece cada cosa en el legacy está en
[legacy/referencia.md](../legacy/referencia.md).

---

## 1. Puntos abiertos y riesgos del sistema nuevo

> El estado de dominio/DNS/email y de la seguridad de la app (auditoría 29/12 + fixes) está en
> [infraestructura-y-seguridad.md](infraestructura-y-seguridad.md).

| # | Tema | Estado | Riesgo si no se resuelve |
|---|------|--------|--------------------------|
| N1 | **Impresión de los dos tickets** (comanda del local + comprobante del cliente) | Decidido + cómo resuelto (spike VO-11, 22/12/2026) | Salen **desde el dashboard** a la **tickeadora** del POS Windows (Erik, 17/12/2026). **Enfoque elegido:** HTML + CSS `@media print` + Chrome `--kiosk-printing` (imprime a la impresora por defecto sin diálogo); **fallback** agente local tipo QZ Tray (ESC/POS) si hace falta corte/cajón. Detalle y fuentes en [impresion-termica.md](impresion-termica.md). Residual: ancho de papel + modelo de impresora, se confirma en VO-19. |
| N2 | **Cajón de dinero** | Fuera de alcance por ahora | No hay cajón en el local (Erik, 17/12/2026). El diseño del ticket/impresión lo deja **contemplado** para sumarlo a futuro (ESC/POS). |
| N3 | **El local carga en el admin el pedido que llega por WhatsApp** | Decidido (Erik, 18/12/2026) | El operador transcribe el pedido de WhatsApp al admin (así se imprime y cuenta en reportes). Entra directo como `en_preparacion`, sin paso previo "pendiente/confirmado" (se puede sumar al enum después si hace falta). |
| N4 | **Zona horaria** | Decidido (regla) | Usar `timestamptz` + `America/Argentina/Cordoba`; nunca `toISOString()` para "hoy". El reporte por fecha es sensible a esto. |
| N5 | **Datos personales del cliente** (Ley 25.326) | Vigilar | La cara pública junta nombre/teléfono/dirección. Pedir solo lo necesario, no loguear completos, no exponer pedidos entre clientes. Sin política de privacidad publicada todavía. |
| N6 | **Tope de gasto en Railway** | Vigilar | Railway no limita solo; hay que fijar el usage limit (~USD 15–20) y evitar servicios extra. |
| N7 | **Validación de input público** | Decidido (regla) | Todo input del cliente se valida/sanitiza en el servidor; consultas siempre por el ORM, nunca SQL por string. |
| N8 | **Flujo de ramas y deploy** | Decidido + conectado (23/12/2026) | Código en GitHub; rama **`production`** = producción, **`development`** = integración. **Railway está conectado a `production` con auto-deploy:** cualquier cambio que llegue a esa rama (merge o push) **dispara el deploy** y corre el pre-deploy (`npm run db:migrate && npm run db:seed`). Riesgo operativo que sigue vigente: **lo que llega a `production` se publica** → no mergear/pushear sin querer desplegar. |
| N9 | **Admin liviano es REQUISITO (hardware viejo)** | Vigilar | VYSE S600: i5-2520M (2 núcleos, 2011), 8 GB DDR3, **256 GB en HDD mecánico (no SSD)**, 1366×768, táctil. Chrome ahí está más exigido que la app nativa vieja → **Server Components por defecto**, mínimo JS en cliente, bundle chico, sin animaciones/imágenes pesadas en el admin, diseño a 1366×768, targets grandes sin hover. Si se pone lento, el salto barato es **SSD** (el cuello es el disco), no RAM. |
| N10 | **Dependencia de internet del admin** | Trade-off a mitigar | El legacy era nativo + SQL Server local → funcionaba **offline**. El nuevo es web sobre Railway (nube): si se cae internet, el mostrador se queda **sin admin en hora pico**. No invalida el modelo web+WhatsApp (decidido), pero exige **conexión confiable en el local** + un **plan B manual** (anotar y cargar después). |
| N11 | **SO "beta en inglés" en el POS** | Anotar | El POS trae Windows 10 versión beta en inglés: riesgo de locale/teclado/actualizaciones. No bloquea la web (lo visible lo controlamos en español), pero conviene tenerlo presente. |
| N12 | **La lista de pedidos trae todo el historial** | Deuda (29/12/2026) | Cuando hay novedades, la lista se vuelve a cargar entera, con todos los pedidos de siempre. Hoy son pocos; con meses de uso se va a poner lenta en la POS. Salida: traer solo la jornada (o los últimos N) y el resto por búsqueda. |
| N13 | **Permisos del `operador` en Productos y Zonas** | **Resuelto (29/12/2026)** | D2: productos (incl. aumento por rubro) y zonas ahora exigen rol `admin` en las acciones + `redirect('/admin')` en las páginas, igual que Rubros/Adicionales/Configuración/Reportes/Usuarios. Commit `96e8751`. Detectado en la auditoría de seguridad del 29/12. |
| N14 | **Ventas después de medianoche** | A tener presente | Inicio y Reportes cuentan por día calendario de Córdoba: lo vendido a las 00:20 suma al día siguiente, aunque sea la misma noche de trabajo. |
| N15 | **El aviso sonoro suena solo con la pantalla Pedidos abierta** | A tener presente | En otra pantalla del admin no avisa. Además el navegador exige un toque después de recargar (el botón lo indica). |
| N16 | **El seed vuelve a crear los adicionales** | A tener presente | Corre en cada deploy: si se borran **todos** los adicionales desde el admin, el siguiente deploy recrea los iniciales. Para ocultarlos, desactivarlos. |
| N17 | **DNSSEC** | **Cerrado (29/12/2026)** | Descartado: nic.ar no permite cargar un registro DS para `.com.ar` (su trámite delega NS, no DS). Se apagó en Cloudflare para no dejarlo pendiente. No afecta a la web. Detalle en [infraestructura-y-seguridad.md](infraestructura-y-seguridad.md). |
| N18 | **Cloudflare sin proxy (defensas perimetrales inactivas)** | Decidido diferir (29/12/2026) | El apex está en "Solo DNS" → WAF, anti-bots, geo-bloqueo y rate-limit de Cloudflare no aplican. La seguridad real está en la app. Proxiar el apex de Railway es delicado (SSL Full strict o se cae la web); se hace aparte si se quiere geo-blindar `/admin`. |
| N19 | **Backups de la base** | **Resuelto (29/12/2026)** | Backup automático **diario** (03:00 Córdoba) de la base de producción por **GitHub Actions** en el repo privado `verde-oliva-backups`: `pg_dump --format=custom` → artifact 30 días. Verificado (run #1 OK). Restaurar con `pg_restore`. Detalle en [infraestructura-y-seguridad.md](infraestructura-y-seguridad.md) §5. |
| N20 | **Acceso público del Postgres** | **Aceptado (29/12/2026)** | Para que el backup externo (GitHub) alcance la base, se activó el acceso público del Postgres en Railway (TCP proxy `…proxy.rlwy.net`). La base quedó **expuesta a Internet**, protegida por contraseña random + SSL. Mitigación ante filtración: rotar la contraseña en Railway y actualizar el secret. Detalle en infraestructura-y-seguridad.md §5. |
| N21 | **Monitoreo / alertas** | **Resuelto (29/12/2026)** | Railway manda mail por defecto si un deploy falla o el servicio crashea; **UptimeRobot** (plan Free, cuenta de Erik) pingea `somosverdeoliva.com.ar` cada 5 min y avisa por mail si no responde. **Sentry** (errores de código, solo-errores, sin datos personales) **activo en producción desde el 31/12**: el código entró a `production` en el PR #38 (30/12) y el 31/12 se cargó `NEXT_PUBLIC_SENTRY_DSN` en Railway. Diferido: webhook/alerta a Telegram/Discord. Detalle en infraestructura-y-seguridad.md §6. |

---

## 2. Lecciones del legacy — qué NO repetir

Verificadas leyendo el código de `../VerdeOliva/`. Cada una ya está contemplada en el modelo/stack
nuevo (ver columna "En el nuevo").

| # | Problema en el legacy | Dónde | En el nuevo |
|---|-----------------------|-------|-------------|
| L1 | **Contraseñas en texto plano**, comparadas por SQL. | `Usuario`, `AccesoADatos/Usuario.cs` | Hash vía **Auth.js**. |
| L2 | **IDs manuales `MAX(IdPedido)+1`**: condición de carrera y **crash con tabla vacía** (`NULL`→`int`). | `AccesoADatos/Pedido.cs` | IDs **autogenerados** por Postgres. |
| L3 | **Dinero como `int`** (pesos, sin centavos) y `float` en la UI → inconsistencia. | tablas + entidades | **Centavos** (`integer`), nunca `float`. |
| L4 | **Rubro acoplado al prefijo del nombre** (`Comida LIKE 'Lomo%'`): renombrar recategoriza. | `AccesoADatos/Producto.cs` | Entidad **`rubros`** + FK `productos.rubro_id` (VO-21); antes fue una columna `categoria` de texto. |
| L5 | **SQL inválido** en `InsertarDetallePedido` (`INSERT ... VALUES ... WHERE`) y en el detalle de `ModificarPedido` (`UPDATE ... WHERE a=@a, b=@b`): **la modificación de detalles no funciona**. | `AccesoADatos/*` | Queries válidas por Drizzle + **tests** de lógica. |
| L6 | **Errores mal manejados**: `catch { return false; throw; }` (throw inalcanzable); `Rollback()` sobre transacción `null`. | `AccesoADatos/Pedido.cs` | Manejo de errores y transacciones serio. |
| L7 | **Bug en `cargarCombo()`**: el menú se asigna al combo de bebidas, pisándolo; el de menú queda vacío. | `Presentacion/RegistrarPedido.cs` | Cuidado al rearmar la UI de pedido. |
| L8 | **Ruta de logo hardcodeada e inexistente** (`C:\Work\detacoopltda\...`), resto de otra app. | `Entidad/CreateTicket.cs` | Assets del ticket **versionados** en el repo. |
| L9 | **Connection string con nombre de máquina** (`Data Source=ERIK`) y duplicada. | `App.config` | `DATABASE_URL` por **variable de entorno**. |
| L10 | **Lógica de negocio en los formularios** (cálculos, reglas de envío, ticket). | `Presentacion/*` | Lógica en **Server Actions / dominio**, separada de la UI. |
| L11 | **Stored procedures muertos** (`InsertarPedido`, `InsertarDetallePedido` sin usar; SQL inline en su lugar). | base + `AccesoADatos/*` | Acceso a datos único y coherente (Drizzle). |
| L12 | **Nombre archivo vs clase** (`RegistrarPedido.cs` → clase `Pedido`, choca con la entidad). | `Presentacion/` | Nombres claros y consistentes. |

> Nota: lo que el legacy hacía **bien** y conviene conservar: el **detalle de pedido como snapshot**
> (guarda nombre y precio al momento de la venta), y el uso de **consultas parametrizadas**
> (`AddWithValue`) que mantenía bajo el riesgo de inyección SQL.
