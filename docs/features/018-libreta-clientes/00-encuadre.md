# 018 — Libreta de clientes (VO-26)

> **Última revisión:** 2026-12-23 · Sesión `[5b6865]` · Tier **compacto** (ajusta A3/tomar-pedido)

## Qué se pide
Que al tomar un pedido, el operador escriba el **teléfono** y, si ese cliente ya pidió antes, se
**autocompleten nombre y dirección** de la última vez. Evita volver a pedir los datos a un cliente
conocido — acelera el pedido telefónico/WhatsApp.

## Alcance
- **Sí:** derivar una "libreta" de clientes de los **pedidos pasados** (por teléfono) y, en la pantalla
  de tomar pedido, autocompletar nombre + dirección al reconocer el teléfono. Sobre **datos de muestra**
  (hasta VO-1).
- **No:** una pantalla/ABM de clientes; editar la libreta; marketing ni exportar contactos (datos
  personales, Ley 25.326 — solo se usan para preparar el pedido, regla del proyecto).

## Decisión de datos (clave para no cruzarse con VO-27)
- **No se agrega tabla `clientes` ni se toca el schema.** La tabla `pedidos` ya guarda
  `clienteNombre` / `clienteTelefono` / `direccion`. La libreta se **deriva**: se agrupan los pedidos
  por teléfono normalizado y se toma el nombre/dirección del **pedido más reciente** de cada teléfono.
  *(Nota VO-1: en la base esto es una consulta de clientes distintos por teléfono; si más adelante se
  quiere una libreta editable, ahí sí entraría una tabla — otro ticket.)*
- Acordado con la sesión de VO-27: así no tocamos `schema.ts` ninguno de los dos.

## Decisiones de diseño (defaults)
- **Match por teléfono normalizado** (solo dígitos): "351 555 1212" reconoce "3515551212".
- **Autocompletar al reconocer el teléfono completo**: si el teléfono tipeado coincide exacto con un
  cliente conocido **y los campos nombre/dirección están vacíos**, se completan solos, con una nota
  "datos de la última vez". Si el operador ya escribió algo, **no se pisa**: aparece un chip
  "Cliente conocido: Nombre — usar sus datos" que completa al tocarlo. (Respeta lo que el operador cargó.)
- Solo entran a la libreta los pedidos con teléfono **y** nombre (un teléfono sin nombre no autocompleta nada).

## Archivos
- `src/lib/clientes/libreta.ts` + `libreta.test.ts` — dominio puro (normalizar, armar, buscar). **Nuevo, disjunto.**
- `src/app/admin/(panel)/pedidos/nuevo/_components/tomar-pedido.tsx` — hacer controlados los inputs de
  cliente + el autocompletar. **⚠️ Archivo compartido con VO-27**: se edita **último**, recién después
  del "commiteado, releé" de esa sesión, releyéndolo. (VO-27 toca el carrito/líneas; VO-26 los inputs
  de cliente — zonas distintas del mismo archivo.)
- Datos de muestra de la libreta: un set chico propio para la verificación (no se depende del
  `_datos-muestra.ts` de pedidos, que está en edición por VO-27).

## Estimación
~0.5-1 día. Sin bloqueos de terceros; única dependencia de orden: el commit de VO-27 en tomar-pedido.tsx.

---

## Gate 1 — APROBADO (2026-12-23)
Erik: "Aprobar y construir". Sin cambios sobre el prototipo (autocompletar al reconocer el teléfono;
chip "usar sus datos" si ya hay algo cargado; teléfono nuevo no molesta).

## Desarrollo + QA
Ver `05-desarrollo.md`. tsc/lint/build **0**, suite **111/111**, verificado en Chrome (autocompleta,
chip sin pisar, botón restaura). Carpeta renumerada 017→018 (ya había un 017-landing-desktop).

## Gate 2 — (pendiente de aprobación de Erik)
