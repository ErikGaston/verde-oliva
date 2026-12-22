# Visión general

> **Última revisión:** 2026-12-21

## Qué es

Verde Oliva es una **aplicación web** para una **rotisería / local de comida rápida**. Reemplaza un
sistema de escritorio (WinForms) que viene funcionando, conservando la lógica de negocio y
agregando una **cara pública** para el cliente final.

Es una **herramienta de un solo local**: no es SaaS, no es multi-tenant, no se vende a terceros.

## Las dos caras

La app es un solo proyecto Next.js con dos zonas bien distintas:

### 1. Pública (sin login)
Confirmada por Erik (17/12/2026): "una landing por fuera también, o alguna forma por si algún usuario
quiere comprar". El modelo es **simple, estilo Pedix** (referencia que mencionó Erik): el cliente arma
el pedido y lo **envía por WhatsApp** al local.

- **Landing** del local + **catálogo/menú** con los productos y precios reales.
- El cliente **arma el pedido y lo envía por WhatsApp**: el sistema abre WhatsApp con el pedido ya
  escrito en el mensaje, dirigido al número del local. **El pedido entra al local por WhatsApp; la web
  no lo guarda** en la base.
- **No hay pago online.** El cliente **paga al recibir** (efectivo o transferencia, en retiro o
  entrega). **Sin pasarela de pago** (sin Mercado Pago por ahora).
- La usa el cliente final, típicamente **desde el celular** → la parte pública es **mobile-first**.

### 2. Admin (con login, Auth.js)
Es lo que hacía el sistema viejo, llevado a la web. Corre en el local sobre un **POS táctil con
Windows** (ver [arquitectura](../tecnico/arquitectura.md)).

- **ABMC de productos** (y precios, con aumento por rubro).
- **ABMC / gestión de pedidos** (los que toma el local en el mostrador/teléfono y los que llegan por
  WhatsApp, que el operador también carga).
- **Consulta por fecha** y **reportes** (total vendido en un rango).
- **Impresión de tickets** (comanda del local + comprobante del cliente).
- Protegida con login; cada acción del admin verifica la sesión en el servidor.

## Actores

| Actor | Acceso | Qué hace |
|---|---|---|
| **Cliente** | Público, sin login | Ve el menú, arma el pedido y lo **envía por WhatsApp**; paga al recibir. Es un concepto para nombrarlo: **no es un usuario del sistema** (no se loguea ni se registra, por ahora). |
| **Administrador** (`admin`) | Login (Auth.js) | Maneja todo el dashboard: productos y precios, zonas de envío, reportes, usuarios, aumento por rubro, **descuentos/recargos** y **borrado** de pedidos. Hace también todo lo del operador. |
| **Operador** (`operador`) | Login (Auth.js) | **Toma y gestiona los pedidos** (alta, modificación, estado, **cancelar**), **imprime tickets** y **ficha**. No toca catálogo/precios/zonas/usuarios, reportes, descuentos ni borra pedidos. |

> Decidido por Erik (17/12/2026) y reflejado en el código (`rol_usuario` enum `admin` \| `operador`).
> El legacy tenía dos perfiles de staff (`Identificacion` 0/1); el nuevo los nombra `admin` y
> `operador`. El **reparto fino de permisos** quedó decidido el 21/12/2026 (D2): lo que toca plata o
> configuración es solo admin. Detalle en [modulos.md § 2.2](modulos.md).

## Flujo del pedido (cliente web)

El pedido del cliente **entra por WhatsApp**: la web arma el mensaje con el pedido y lo abre en
WhatsApp del cliente hacia el número del local (**deep link `wa.me`**, sin integración con la API de
WhatsApp Business). Es el modelo simple "tipo Pedix" que pidió Erik.

Consecuencia de diseño: **la cara pública no escribe pedidos en la base** — solo lee el catálogo y
genera el mensaje. El pedido lo recibe el local en su WhatsApp.

**Decidido** (Erik, 18/12/2026): al recibir el pedido por WhatsApp, el **operador lo carga en el admin**
para imprimir los tickets y que cuente en los reportes (no queda solo en el chat). Entra directo como
`en_preparacion`, sin un paso previo "pendiente/confirmado". Ver [decisiones](../decisiones/README.md)
(D10).

## Qué NO hace (heredado del legacy, salvo decisión en contra)

- **No** maneja stock/inventario (los productos tienen precio; la "disponibilidad" para el catálogo es
  un flag, no un conteo).
- **No** maneja mesas ni salón; es **mostrador / delivery** (envía o retira).
- **No** emite factura fiscal (AFIP); el ticket es un comprobante interno.
- **No** cobra online ni discrimina medios de pago (paga al recibir).
- **No** integra la API de WhatsApp Business: el pedido viaja por un **deep link** a WhatsApp, no por
  una integración programática.
- **No** es multisucursal.

## Restricciones que ordenan el diseño

- **Costo:** hosting en Railway (Hobby) con **tope ~USD 15–20**. Empuja a una app monolítica en Next,
  una sola base, sin servicios extra. Ver [arquitectura](../tecnico/arquitectura.md).
- **Datos del cliente:** la cara pública arma el pedido con **datos personales** (nombre, teléfono,
  dirección; Ley 25.326). Como el pedido se manda por WhatsApp y no se guarda, el dato queda en el
  canal de WhatsApp; igual se pide solo lo necesario. Ver la regla
  `.claude/rules/03-seguridad-y-produccion.md`.
- **Veracidad de cara al cliente:** precios, disponibilidad y tiempos que muestra la web son los
  **reales**; no se promete lo que el local no cumple.
