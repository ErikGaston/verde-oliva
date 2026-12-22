# Alcance del MVP

> **Última revisión:** 2026-12-21

Qué entra en la **primera versión usable** (MVP) y qué queda afuera o para después. Consolida las
decisiones tomadas con Erik el 17/12/2026. Lo que todavía no se decidió se marca **A definir**; lo que
propongo pero necesita tu visto bueno, **Propuesta**.

## Objetivo del MVP

Reemplazar el sistema de escritorio viejo por una web que el local **use de verdad** para: mostrar el
menú al público, recibir pedidos (por WhatsApp desde la web y cargados en el mostrador), y gestionar
productos, pedidos y reportes desde un panel admin en el POS.

## Métricas de éxito

Fijadas por Erik (18/12/2026). Son observables sin instrumentar nada, en una semana de uso real:

1. **Corte del sistema viejo** — el local opera 100% con el nuevo y apaga el viejo. Medición: sí/no +
   fecha. Es la prueba de fuego; si no pasa, el resto no importa.
2. **Pedidos por WhatsApp desde la web** — cantidad en una semana + % que llegan **bien armados** (sin
   pedirle al cliente que repita). Mide que la cara pública trae pedidos y que el mensaje sale legible.
3. **Tiempo de cargar un pedido en el POS (hora pico)** — cronometrar unos pedidos y comparar con el
   viejo. Mide que la web no haya hecho más lenta la operación en el hardware viejo.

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
- **Tomar y gestionar pedidos** desde el POS: alta, ver/buscar, **editar**, **cambiar estado**
  (`en_preparacion → listo → entregado`), **cancelar** y reimprimir tickets. (Borrado real solo para un
  error de carga.)
- **Imprimir 2 tickets** al cerrar el pedido (local + cliente), desde el dashboard a la tickeadora
  instalada en el POS.
- **Reporte de pedidos por fecha** con total vendido.
- Autenticación con dos roles: **`admin`** (administrador) y **`operador`**.

**Ampliación decidida (21/12/2026)** — detalle y deltas de datos en [modulos](modulos.md) §
"Ampliación de alcance"; tickets VO-21…VO-28 en [`PRIORIDAD.md`](../../PRIORIDAD.md):
- **Configuración del local**: nombre, **nº de WhatsApp destino**, dirección, **mínimo de pedido**
  (global, solo envío, configurable), y toggle **"cerrado hoy"** (cierre excepcional).
- **Horarios de atención**: la cara pública **avisa** si está cerrado, pero **no bloquea** el envío.
- **Rubros como entidad** (ordenables) + **orden del menú**; el aumento por rubro opera sobre un id.
- **Forma de pago** (`efectivo` / `transferencia` / `tarjeta`-posnet) + **vuelto** (efectivo); y
  **descuentos/recargos** manuales a nivel pedido.
- **Usuario responsable** del pedido (quién lo tomó / canceló), estado **`en_camino`** (solo envíos)
  y **timestamps** por transición de estado.
- **Libreta de clientes**: autocaptura por teléfono para rearmar/reenviar (solo para tomar pedidos).
- **Adicionales con precio** (sueltos, **lista global**; variantes/tamaños y asociar a rubro, después).
- **Reportes ampliados**: top de productos, ventas por rubro/origen/zona, ticket promedio, % cancelados
  y **pedidos por hora/día** (horas pico).
- **Aviso sonoro** al entrar un pedido nuevo a la cola del admin.

**Control horario / fichaje de empleados (RRHH, 21/12/2026)** — pedido de los dueños (estilo Humand);
dominio nuevo, aparte del sistema de pedidos. Tickets VO-29…VO-31 (Fase 1.c), detalle en
[modulos](modulos.md) § 11:
- **Fichaje** de entrada/salida en el POS (el empleado selecciona su nombre **+ PIN de 4 dígitos**).
- **Empleados** como entidad propia (todos los del local, usen o no el sistema de pedidos).
- **Reporte de horas** mensual por empleado para la liquidación (Gabi liquida por **total mensual**),
  **exportable a Excel `.xlsx`**.

### Nice-to-have / Fase posterior — decidido como "después"
- **Segunda pantalla** (11.6", de cara al cliente) en el POS mostrando pedido y total.
- **Botones** para elegir zona de envío (en el MVP: select/autocomplete).
- **Apertura del cajón de dinero** (hoy no hay cajón; diseño lo contempla).
- **Rol diferenciado** `cajero` vs `admin` (el legacy los tenía).

### Decisiones de alcance — todas tomadas
- **Carga del pedido de WhatsApp:** el operador lo transcribe en el admin (entra como
  `en_preparacion`). Decidido (Erik, 18/12/2026).
- **Impresión:** los tickets salen desde el dashboard a la tickeadora instalada en el POS. Decidido.

> No quedan decisiones de **alcance** pendientes para el MVP. El único detalle abierto es **técnico**
> (cómo imprime exactamente), no de producto. Ver [decisiones](../decisiones/README.md) (D6/D10).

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
