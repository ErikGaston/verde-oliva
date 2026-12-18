# Alcance del MVP

> **Última revisión:** 2026-12-17

Qué entra en la **primera versión usable** (MVP) y qué queda afuera o para después. Consolida las
decisiones tomadas con Erik el 17/12/2026. Lo que todavía no se decidió se marca **A definir**; lo que
propongo pero necesita tu visto bueno, **Propuesta**.

## Objetivo del MVP

Reemplazar el sistema de escritorio viejo por una web que el local **use de verdad** para: mostrar el
menú al público, recibir pedidos (por WhatsApp desde la web y cargados en el mostrador), y gestionar
productos, pedidos y reportes desde un panel admin en el POS.

## Métricas de éxito — A definir

Erik todavía no fijó métricas. **Propuesta** de candidatas a confirmar:
- El local **deja de usar el sistema viejo** para operar (corte real).
- Los pedidos que llegan por WhatsApp desde la web llegan **completos y legibles** (sin errores de
  armado del mensaje).
- Cargar un pedido en el POS es **igual o más rápido** que en el sistema viejo.
- El reporte por fecha cuadra con lo que vendió el local.

> Sin métricas no hay forma objetiva de decir "el MVP funcionó". Conviene fijar 2–3.

## Alcance — Must / Nice / Future

Prioridad estilo Must-have / Nice-to-have / Future (práctica estándar de scoping de MVP).

### Must-have (entra en el MVP) — ya decidido
**Cara pública (sin login):**
- Landing del local.
- Catálogo/menú con productos **disponibles** y **precio real**, agrupados por rubro.
- Armar pedido: elegir productos y cantidades; **envío o retira**; si envío, **elegir zona**; datos de
  contacto; **hora opcional**.
- **Enviar por WhatsApp** (deep link `wa.me`), sin pago online.

**Cara admin (login con Auth.js):**
- ABMC de **productos** (nombre, rubro, precio, disponibilidad) + **aumento de precio por rubro**.
- ABMC de **zonas de envío** (nombre + precio).
- **Tomar / gestionar pedidos** (alta, modificar, eliminar, consultar) desde el POS.
- **Imprimir 2 tickets** al cerrar el pedido (local + cliente), desde el dashboard a la tickeadora
  instalada en el POS.
- **Reporte de pedidos por fecha** con total vendido.
- Autenticación con dos roles: **`admin`** (administrador) y **`operador`**.

### Nice-to-have / Fase posterior — decidido como "después"
- **Segunda pantalla** (11.6", de cara al cliente) en el POS mostrando pedido y total.
- **Botones** para elegir zona de envío (en el MVP: select/autocomplete).
- **Apertura del cajón de dinero** (hoy no hay cajón; diseño lo contempla).
- **Rol diferenciado** `cajero` vs `admin` (el legacy los tenía).

### A definir (Erik) — bloquea parte del alcance
- Si el admin **carga el pedido que llega por WhatsApp** (y si hay un estado previo
  "pendiente/confirmado"). Define si los pedidos web cuentan en tickets/reportes.
- **Métricas de éxito** (arriba).

> **Impresión:** ya decidida — los tickets salen desde el dashboard a la tickeadora instalada en el
> POS (falta solo el detalle de implementación; ver [decisiones](../decisiones/README.md) D6).

## Fuera de alcance (no se hace en este proyecto, salvo decisión nueva)

- Pago online / pasarela (Mercado Pago). Paga al recibir.
- Factura fiscal (AFIP).
- Stock / inventario (los productos tienen precio, no cantidad).
- Multisucursal / multi-tenant (es una herramienta de **un solo local**).
- Mesas / salón.
- Integración con la **API de WhatsApp Business** (el pedido va por deep link).
- Cuentas de cliente / login público.

## Definición de "terminado" (Definition of Done)

Para una funcionalidad del MVP (se refina con el workflow `/feature`):
- Cumple sus **criterios de aceptación** (ver [flujos](flujos.md)).
- Pasa `tsc --noEmit`, `lint` y `build` (regla `.claude/rules/02-codigo.md`).
- Lógica pura (totales, validaciones) **con test**.
- Respeta las reglas transversales: dinero en centavos, zona Córdoba, español rioplatense, accesible
  en el POS táctil 1366×768, admin protegido en el servidor.
- Documentación de `docs/` actualizada.

## Relación con otros documentos

- Las **features** se construyen una por una con `/feature`, cada una con su PRD en
  [`../features/`](../features/README.md). Este documento es el alcance **global**; los PRD son el
  detalle por funcionalidad.
- El **porqué** de cada decisión de alcance está en [decisiones](../decisiones/README.md).
