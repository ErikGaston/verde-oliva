# 023 · Aviso sonoro de pedidos nuevos (VO-32)

> Última revisión: 2026-12-23 · Sesión [a18b1f]

## Qué

Cuando entra un pedido nuevo a la cola del admin (pantalla de Pedidos, A4), el sistema avisa con un
sonido para que el operador lo note aunque no esté mirando la pantalla. Toggle on/off por terminal.

## Tier y proceso

**Compacto orquestado inline.** Scope chico y acotado (un control en una pantalla ya diseñada), sin
mockup propio: se integra en el header de la lista de pedidos existente. El orquestador codeó inline;
no se spawnearon subagentes. Se mantuvieron Gate 1, QA (comandos + verificación en Chrome) y Gate 2.

Erik pidió VO-32 explícitamente después de que se le describiera el alcance exacto y la limitación (el
disparo real depende de VO-1); esa aprobación del alcance descrito hace de **Gate 1**.

## Alcance

**Entra:**
- Dominio puro `src/lib/pedidos/aviso.ts`: `hayPedidoNuevo(idsAnteriores, idsActuales)` — detecta si
  entró al menos un id que no estaba (usa ids, no el total, porque la cantidad puede quedar igual si
  entra uno y se entrega otro en el mismo refresco). 6 tests.
- Componente `_components/aviso-sonoro.tsx`: toggle "Aviso: on/off" en el header de la cola. Preferencia
  guardada en `localStorage` (`vo-aviso-sonoro`), leída con `useSyncExternalStore` (snapshot de
  servidor = false, sin mismatch de hidratación; mismo patrón que `estado-local.tsx`). El evento
  `storage` sincroniza dos pestañas del mismo POS.
- Sonido: dos pulsos cortos vía Web Audio API (`AudioContext` + osciladores), **sin archivo de audio**.
  El `AudioContext` se crea/resume con el gesto del click (política de autoplay de los navegadores). Al
  activar, un bip de prueba confirma que suena.
- Integración en `lista-pedidos.tsx`: el toggle recibe los ids de la cola; cuando ese arreglo crece con
  un id nuevo, suena (si está activo).

**No entra (pend. VO-1 / tiempo real):**
- El **disparo automático real**. Hoy la cola es muestra estática: el mecanismo reacciona al arreglo de
  ids, pero sin VO-1 ni un canal que meta pedidos en vivo, el evento "entró un pedido" no ocurre solo.
  Lo verificable ahora es el toggle, el bip de prueba y la persistencia; el disparo por id nuevo queda
  cubierto por los tests de `hayPedidoNuevo`. Cuando esté VO-1 + refresco/polling de la cola, suena solo.

## QA

- `tsc` 0 · `lint` 0 · `build` OK · **155 tests** (6 nuevos de `hayPedidoNuevo`).
- **Verificado en Chrome** (ruta descartable sobre la lista de pedidos de muestra): toggle off→on
  (fondo oliva, campana llena), sin errores de consola (audio y sin mismatch de hidratación), y la
  preferencia persiste al recargar. Verificado contra el componente final (useSyncExternalStore).

## Gate 2

Commit + push a `development` con el OK explícito de Erik.

## Actualización 2026-12-29 — con datos reales

> Reemplaza lo que arriba figura como pendiente de VO-1.

Commits `a73aa8d` y `da43c53`. La lista consulta `/admin/pedidos/novedades` cada 15 s y se actualiza sola;
suena cuando entra un pedido y avisa si se corta la conexión. Los navegadores no dejan sonar hasta que alguien
toca la página: en ese caso el botón dice "Tocá para que suene". Suena solo con la pantalla Pedidos abierta.
