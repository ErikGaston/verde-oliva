# Mapa de pantallas

> **Última revisión:** 2026-12-29

Índice único de **todas las pantallas** del MVP: ruta, quién entra, qué hace, qué datos usa, con qué
ticket de [`PRIORIDAD.md`](../../PRIORIDAD.md) se construye y cuál es su **prototipo visual aprobado**.

El **diseño visual ya está hecho y elegido por Erik** (18/12/2026): hay un mockup HTML por pantalla en
[`../benchmark/mockups/diseno-final/`](../benchmark/mockups/diseno-final/) (abrir `index.html` para
navegarlos; identidad Bricolage Grotesque + Space Grotesk, acento oliva). Son **maquetas estáticas**
(datos de ejemplo, sin lógica). La columna **Prototipo** de cada tabla linkea al archivo que `/feature`
toma como **diseño aprobado** en el Gate 1 — no se rediseña desde cero lo que ya está decidido; se
construye de verdad en Next.js con tokens centralizados. Las **rutas** son propuestas; el
scaffolding/diseño las confirma.

## Navegación

```mermaid
flowchart TD
    subgraph Publico["Pública (sin login)"]
        Landing["/ Landing"]
        Menu["/menu Catálogo"]
        Carrito["Armado del pedido<br/>(carrito, en el cliente)"]
        WA(["WhatsApp del local"])
        Landing --> Menu --> Carrito -->|arma mensaje| WA
    end
    subgraph Admin["Admin (/admin, con login)"]
        Login["/admin/login"]
        Home["/admin Inicio"]
        Pedidos["/admin/pedidos (lista)"]
        PedNuevo["/admin/pedidos/nuevo"]
        PedDet["/admin/pedidos/[id]"]
        Productos["/admin/productos"]
        Zonas["/admin/zonas"]
        Reportes["/admin/reportes"]
        Usuarios["/admin/usuarios"]
        Login --> Home
        Home --> Pedidos & Productos & Zonas & Reportes & Usuarios
        Pedidos --> PedNuevo & PedDet
    end
```

## Pública (sin login)

| Pantalla | Ruta (propuesta) | Qué hace | Datos | Ticket | Prototipo |
|---|---|---|---|---|---|
| **Landing** | `/` | Presentación del local, contacto, cómo pedir. Mobile-first. | — | VO-17 | [P1](../benchmark/mockups/diseno-final/publica-landing.html) |
| **Catálogo / menú** | `/menu` | Lista productos **disponibles** con precio real, por rubro. Única parte pública que **lee** la base. | `productos` (lee) | VO-14 | [P2](../benchmark/mockups/diseno-final/publica.html) |
| **Armado del pedido** | (carrito en el cliente) | Elegir productos y cantidades, envío/retira + zona, datos, hora; ver total. | — (estado en el cliente) | VO-15 | [P3](../benchmark/mockups/diseno-final/publica-carrito.html) |
| **Confirmación → WhatsApp** | (acción, no ruta) | Arma el mensaje con el pedido y abre WhatsApp (`wa.me`). No persiste. | `zonas_envio` (lee, para el costo) | VO-16 | [P4](../benchmark/mockups/diseno-final/publica-checkout.html) |

## Admin (`/admin/*`, con login Auth.js)

| Pantalla | Ruta (propuesta) | Quién | Qué hace | Datos | Ticket | Prototipo |
|---|---|---|---|---|---|---|
| **Login** | `/admin/login` | — | Entrar con Auth.js. Sesión validada en el servidor. | `usuarios` | VO-3 | [A1](../benchmark/mockups/diseno-final/admin-login.html) |
| **Inicio** | `/admin` | admin / operador | Punto de entrada; accesos a cada sección. | — | VO-4 | [A2](../benchmark/mockups/diseno-final/admin-home.html) |
| **Pedidos — lista** | `/admin/pedidos` | admin / operador | Listar + **buscar/filtrar** (fecha, estado, origen). | `pedidos` | VO-9 | [A4](../benchmark/mockups/diseno-final/admin-pedidos.html) |
| **Pedido — alta** | `/admin/pedidos/nuevo` | admin / operador | Cargar pedido (incluye transcribir el de WhatsApp). | `pedidos`, `detalles_pedido`, `productos`, `zonas_envio` | VO-8 | [A3](../benchmark/mockups/diseno-final/admin.html) |
| **Pedido — detalle / edición** | `/admin/pedidos/[id]` | admin / operador | Ver, **editar**, **cambiar estado**, **cancelar**, **reimprimir**. | `pedidos`, `detalles_pedido` | VO-9, VO-10 | [A5](../benchmark/mockups/diseno-final/admin-pedido-detalle.html) |
| **Productos** | `/admin/productos` | admin | ABM + disponibilidad + **aumento por rubro**. | `productos` | VO-5, VO-6 | [A6](../benchmark/mockups/diseno-final/admin-productos.html) · [A7](../benchmark/mockups/diseno-final/admin-producto-form.html) · [A8](../benchmark/mockups/diseno-final/admin-aumento-rubro.html) |
| **Zonas de envío** | `/admin/zonas` | admin | ABM (nombre + costo). | `zonas_envio` | VO-7 | [A9](../benchmark/mockups/diseno-final/admin-zonas.html) |
| **Reportes** | `/admin/reportes` | admin | Listado por rango de fechas + **total vendido** (zona Córdoba). | `pedidos` | VO-12 | [A10](../benchmark/mockups/diseno-final/admin-reporte.html) |
| **Usuarios** | `/admin/usuarios` | admin | ABM del staff (rol `admin`/`operador`). | `usuarios` | VO-13 | — (sin mockup; diseñar con `/feature`) |

## Reglas que aplican a todas

- **Admin:** táctil, 1366×768 (y usable desde el celular a 360 px, VO-33), front liviano (POS viejo), sesión verificada en el servidor en cada
  acción. Ver [requisitos no funcionales](../tecnico/requisitos-no-funcionales.md).
- **Público:** mobile-first (360 px), no escribe en la base, sanitizar el mensaje de WhatsApp.
- Dinero en centavos, fechas en `America/Argentina/Cordoba`, español rioplatense.
- Cada pantalla se construye con **`/feature`** y deja su carpeta en
  [`../features/`](../features/README.md).

## Relación con el resto de la documentación

- **Prototipo visual aprobado de cada pantalla:** [mockups del diseño final](../benchmark/mockups/diseno-final/) (abrir `index.html`) y su [README](../benchmark/mockups/README.md).
- **Qué hace cada pantalla en detalle:** [funcionalidades](funcionalidades.md).
- **Recorridos y criterios de aceptación:** [flujos](flujos.md).
- **Datos que toca cada una:** [modelo de datos](../tecnico/modelo-de-datos.md).
- **En qué orden se construyen:** [`PRIORIDAD.md`](../../PRIORIDAD.md).
