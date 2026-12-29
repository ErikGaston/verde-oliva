# VO-34 — Visor al cliente (2ª pantalla de la POS)

> **Última revisión:** 2026-12-29 · Estado: encuadre (pre Gate 1) · Sesión [3e2440]

## Historia

Como **operador del mostrador**, quiero que la **2ª pantalla de la POS (11.6", de cara al cliente)**
muestre el pedido que estoy cargando y el total, para que el cliente **vea y confirme lo que se le va
a cobrar** mientras pido; y cuando no hay nadie cargando, que la pantalla sirva de **vidriera** para
que el cliente se lleve el WhatsApp y pida la próxima desde su casa.

## Contexto

La POS es la **VYSE S600, doble pantalla táctil** (operador 15.6" + cliente 11.6"), Windows 10. El
admin corre en el navegador de la pantalla del operador. Esta feature aprovecha la 2ª pantalla, que
hoy está sin uso (idea anotada en `CLAUDE.md` → Operación).

## Qué hace (3 modos)

1. **Idle** (sin pedido en curso): marca del local — logo + "Recién hecho cada noche" + **QR al
   WhatsApp** del local (del número guardado en Configuración) + 2-3 destacados. Invita a pedir la
   próxima desde casa.
2. **En vivo** (el operador está cargando en "Tomar pedido"): lista de ítems con **nombre, cantidad y
   subtotal**, el envío si corresponde, y el **total grande**. Se actualiza a medida que el operador
   toca. Si cargó "paga con" (efectivo), muestra el **vuelto**.
3. **Confirmado**: al guardar el pedido, "**¡Gracias! Pedido #N**" unos segundos y vuelve a idle.

## Cómo funciona (sin backend, sin tocar la base)

- Ruta nueva **`/mostrador`** (dentro del admin, protegida con `auth()` como el resto del panel: la
  abre el operador logueado). Es una pantalla **client-side**, de solo lectura.
- La pantalla de **tomar pedido** (`/admin/pedidos/nuevo` y `/[id]/editar`) **emite** su estado actual
  (líneas, total, envío, pago, vuelto, y "confirmado #N" al guardar) por **`BroadcastChannel`**.
  `/mostrador` **escucha** y renderiza. Mismo navegador, misma máquina, mismo origen → sin servidor.
- El operador abre el visor una vez (botón "Abrir visor al cliente" en el admin → ventana nueva → la
  arrastra a la 2ª pantalla y la deja). Queda escuchando.
- **No persiste nada** nuevo: no toca la base, no agrega tablas ni migraciones.

## Criterios de aceptación (verificables)

1. Con el visor abierto y sin pedido, se ve el modo **idle** con el QR que apunta al `wa.me` del número
   de Configuración (escaneado, abre el WhatsApp del local).
2. Al agregar/quitar productos o cambiar cantidades en tomar pedido, el visor **refleja los cambios**
   (ítems, subtotales y total) **sin recargar**, en < 1 s.
3. Con entrega a domicilio y zona elegida, el visor muestra la **línea de envío** y el total la incluye.
4. Forma de pago **efectivo** con "paga con" cargado → el visor muestra el **vuelto** correcto.
   Transferencia/tarjeta → no muestra vuelto.
5. Al **guardar** el pedido, el visor muestra "¡Gracias! Pedido #N" y **vuelve a idle** solo.
6. Si se **edita** un pedido existente, el visor también refleja el armado (misma pantalla de carga).
7. El visor es **solo lectura**: no tiene controles que modifiquen el pedido.
8. Legible **a distancia** en la pantalla de 11.6": tipografía grande, buen contraste (fondo oliva,
   texto crema, como el hero de la landing).

## Cómo verificar (incluido el error)

- Dos ventanas del mismo navegador (una en `/admin/pedidos/nuevo`, otra en `/mostrador`): cargar un
  pedido y ver el reflejo en vivo; guardar y ver "Gracias"; probar efectivo con vuelto y envío con zona.
- **Caso de error / borde:** abrir `/mostrador` **sin** la pantalla de carga abierta → debe quedar en
  idle (no romperse ni quedar en blanco). Cerrar la pantalla de carga mientras el visor está en "en
  vivo" → el visor vuelve a idle tras un tiempo sin señal (heartbeat), no se queda congelado.
- **Dispositivo real (queda en VO-33):** verlo en la 2ª pantalla física de la POS (tamaño de letra,
  distancia de lectura). Acá se verifica la lógica; el "cómo se ve en el equipo" va con VO-33.

## Fuera de alcance

- No persiste el visor ni "sesiones de mostrador" en la base.
- No sincroniza entre **máquinas distintas** (es a propósito local: BroadcastChannel, misma máquina).
- No muestra la carta completa en idle (se decidió QR, no carta — la carta la abre el cliente al
  escanear). Ver decisión abajo.
- No hay sonido (eso es VO-32, la cola del admin).
- La posición/arranque automático de la ventana en la 2ª pantalla es manual (Windows); no se
  automatiza desde la web.

## Decisiones (grilling, 29/12/2026, con Erik)

- **Idle = branded + QR**, no carta completa. Motivo: el cliente en el mostrador ya está pidiendo; el
  QR da retención (lleva a la web, que es la carta, + guarda el contacto) y es liviano para la POS vieja.
- **En vivo = ítems con precio + total** (visor tipo supermercado, transparencia).
- **Cobro = total siempre visible + "Gracias" al cerrar**, sin pantalla de cobro dedicada (el total ya
  está a la vista; el vuelto aparece si se cargó "paga con").

## Plan técnico (borrador — se cierra en Fase 4)

- `/mostrador/page.tsx`: página admin (auth) que monta el componente cliente del visor.
- `src/lib/mostrador/canal.ts`: contrato del mensaje (tipo puro + helpers emitir/escuchar sobre
  `BroadcastChannel`, con heartbeat para detectar que la pantalla de carga se cerró). Lógica pura con test.
- Enganche emisor en `tomar-pedido.tsx` (ya tiene todo el estado: líneas, total, envío, pago, vuelto):
  publicar en cada cambio y al confirmar (con el `#N` que devuelve `cerrarPedido`/`editarPedido`).
- Botón "Abrir visor al cliente" en el admin (home o rail) → `window.open('/mostrador')`.
- QR: generar client-side del `wa.me/<whatsapp>` (lib chica o data-URL), con el número de Configuración.
- Reutiliza `dinero.ts` (formato) y los tokens de diseño existentes. Sin cambios de schema.

## Estado de implementación (29/12/2026, sesión [3e2440])

### Qué se hizo
- `src/lib/mostrador/canal.ts` (contrato `EstadoVisor` + `construirItemsVisor` puro + `abrirCanal`) con
  test (`canal.test.ts`). `usar-emisor.ts` (hook emisor con latido + aviso idle al desmontar).
- Ruta `/admin/mostrador` (`page.tsx` con `auth()` + QR generado server-side con `qrcode`) y el visor
  cliente (`_components/visor.tsx`, 3 modos).
- Enganche emisor en `tomar-pedido.tsx` (solo modo **nuevo**; editar no refleja). `?confirmado=1` en el
  redirect de `cerrarPedido` → `AvisoConfirmado` en el detalle avisa el "¡Gracias!". Botón "Abrir visor
  al cliente" en el home del admin (popup).
- Dependencia nueva: **`qrcode`** (+ `@types/qrcode`).
- Fixes del review independiente aplicados: layout con scroll y auto-scroll (pedidos largos), anti-reenvío
  del "Gracias" (guard + `replaceState`), emisor idle que no late, `ultimoRef` reseteado, popup en vez de
  pestaña, copy del "Gracias" sin prometer aviso.

### Verificación (Chrome, localhost, dos ventanas — 29/12)
- ✅ Idle con QR real (apunta al `wa.me` de Configuración), marca y destacados.
- ✅ Pedido en vivo: ítems + cantidades + subtotales + total, en tiempo real.
- ✅ Vuelto (efectivo + "paga con"): $51.700 / paga $60.000 / vuelto $8.300.
- ✅ "¡Gracias! Pedido #N" al cerrar, y vuelta sola a idle a los 6 s.
- ✅ Recargar el detalle NO reenvía el "Gracias" (fix verificado).
- ✅ Reabrir "Tomar pedido" tras cerrar → carrito vacío (no revive el pedido anterior).
- `tsc`/`lint`/`build` ✓ (0/0), 207 tests (5 nuevos).

### Falta
- **Línea de envío**: no se probó por UI (la base de dev no tiene zonas cargadas). Es un `Row`
  pass-through del costo que ya calcula `tomar-pedido` (lógica con test). Verificar cuando haya zonas.
- **Dispositivo real**: cómo se ve y se lee en la 2ª pantalla física de 11.6" de la POS → va con VO-33.
- **Desviación del alcance (criterio 6)**: por privacidad, el visor **no** refleja la edición de un
  pedido ni dice "Gracias" al editar (un pedido telefónico que se edita no tiene al cliente enfrente).
  A confirmar con Erik si se quiere el reflejo en edición.
- **Migración 0008**: se aplicó `npm run db:migrate` en Neon-dev (faltaba la tabla `configuracion`).
