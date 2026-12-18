# Sistema legacy (referencia)

> **Última revisión:** 2026-12-17

El sistema viejo vive en [`../../VerdeOliva/`](../../VerdeOliva/) (repositorio aparte, tomado como
referencia; gitignored por este repo). **No es el stack nuevo.** Se documenta por dos motivos: es la
**especificación funcional viva** (lo que el nuevo tiene que saber hacer) y su deuda es la lista de
cosas a no repetir (ver [deuda-tecnica-y-riesgos](../tecnico/deuda-tecnica-y-riesgos.md)).

Jerarquía de fuentes del proyecto: código → skills → `docs/` → **legacy** (registro histórico, no
fuente del sistema nuevo).

## Qué era

Aplicación de **escritorio C# WinForms** sobre **.NET Framework 4.6** y **SQL Server** (~2020),
arquitectura en capas (Presentación → Controller → AccesoADatos → Entidad), reportes en
**ReportViewer (RDLC)** e impresión de ticket en impresora térmica vía API de Windows
(`winspool.Drv`, ESC/POS), con apertura de cajón de dinero.

Datos del local (del encabezado del ticket): **Verde Oliva**, "Av. Olivares y Esq. Molle - Mi Valle
Golf", tel. 351 - 3881552 / 351 - 2408897 (Córdoba).

**Stack legacy (no se porta):** C#, WinForms, .NET 4.6, SQL Server, stored procedures, ADO.NET,
Microsoft.ReportViewer 15, Microsoft.SqlServer.Types, `.rdlc`.

## Modelo de datos legacy (SQL Server)

Punto de partida del [modelo nuevo](../tecnico/modelo-de-datos.md) (que se rehace en Postgres + Drizzle).
Script completo en `../../VerdeOliva/README.md`.

- **`Producto`** `(Codigo int PK, Comida varchar(50), CostoUnitario int)`
- **`Pedido`** `(IdPedido int PK, FechaHora datetime, Direccion varchar(50), MontoTotal int)`
- **`DetallePedido`** `(IdPedido, IdDetallePedido, Comida, Cantidad, CostoUnitario, CostoTotal)`
  — PK compuesta `(IdDetallePedido, IdPedido)`, FK `IdPedido → Pedido`.
- **`Usuario`** `(Nombre varchar(50), Contraseña varchar(50), Identificacion int)` — sin PK;
  `Identificacion` 0 = perfil completo, 1 = reducido.

Stored procedures: `InsertarPedido`, `InsertarDetallePedido` (**sin usar**; el código ejecuta SQL
inline) y `ObtenerProducto` (usado).

> El detalle guardaba el **nombre y precio como texto** (snapshot), no una FK viva a `Producto`. Eso
> está bien y se conserva en el nuevo. El **rubro** salía del **prefijo del nombre**; eso no se
> conserva (ver [glosario](../producto/glosario.md)).

## Funcionalidades legacy (especificación a replicar)

Formularios WinForms y qué hacían:

- **Login** (`VerificarContraseña`) → enruta por rol (0/1) a la pantalla completa o reducida.
- **Alta de pedido** (`RegistrarPedido`, clase `Pedido`): combos por rubro, grilla, cálculo de total,
  radios **Envío1 / Envío2 / Busca** (ajustan total y hora de salida: +20 min busca, +40 min envío),
  autocompletado de direcciones, inserción **transaccional** (cabecera + detalle), impresión del
  ticket **dos veces**.
- **Modificar pedido** (`ModificarPedido`): busca por número, edita, reimprime. *(La edición de
  detalles estaba rota — ver deuda L5.)*
- **Consultar pedido** (`ConsultarPedido`); **Eliminar pedido** (`EliminarPedido`: borra detalles y
  luego la cabecera).
- **Reporte por fecha** (`ListadoFechaPedido` → `ReporteListadoPedido`): pedidos de un rango + total
  vendido (RDLC). Sumaba 3 horas a mano por zona horaria.
- **ABMC de productos** (`RegistrarProducto`; `ActualizarProducto` con **aumento por rubro**;
  `EliminarProducto`; `ConsultarProducto`).
- **Ticket** (`CreaTicket`): arma el ticket a 40 columnas, lo imprime crudo, corta el papel y abre el
  cajón (ESC/POS).

## Mapa de navegación legacy

```mermaid
flowchart TD
    Login["VerificarContraseña (login)"]
    Login -->|"rol 0"| PP["PantallaPrincipal (completo)"]
    Login -->|"rol 1"| PP1["PantallaPrincipal_1 (reducido)"]
    PP --> RegP["Alta de pedido"]
    PP --> ModP["Modificar pedido"]
    PP --> ConP["Consultar pedido"]
    PP --> ElimP["Eliminar pedido"]
    PP --> Rep["Reporte por fecha"]
    PP --> ProdCRUD["ABMC productos"]
    PP1 --> RegP
    PP1 --> ConP
    PP1 --> ConPr["Consultar producto"]
```

## Deuda técnica

El detalle (12 puntos verificados en el código, con dónde aparece cada uno y cómo se resuelve en el
nuevo) está en [tecnico/deuda-tecnica-y-riesgos.md § Lecciones del legacy](../tecnico/deuda-tecnica-y-riesgos.md#2-lecciones-del-legacy--qué-no-repetir).
En una línea: contraseñas en texto plano, IDs manuales con riesgo de carrera, dinero en `int`, rubro
por prefijo de texto, dos métodos con SQL inválido, manejo de errores roto y lógica de negocio metida
en los formularios.

## El legacy no se toca

Es referencia de **solo lectura**. No se compila, no se edita, no se migra su código: se lee para
entender el dominio. Su guía para levantarlo (si hiciera falta compararlo) está en su propio
`README.md`.
