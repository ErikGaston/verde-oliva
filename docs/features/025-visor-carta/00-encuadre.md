# VO-35 — Visor idle: carrusel QR + carta

> **Última revisión:** 2026-12-29 · Sesión [3e2440] · Depende de VO-34 (visor ya en producción de código)

## Historia

> Como **dueño del local**, quiero que la 2ª pantalla, cuando no hay un pedido cargándose, **vaya
> mostrando la carta además del QR**, para que el cliente que espera en el mostrador vea qué puede
> pedir y, de paso, se lleve el contacto de WhatsApp para la próxima.

Hoy el idle del visor (VO-34) es una sola pantalla fija: marca + QR al WhatsApp + cuatro destacados.
VO-35 convierte ese idle en un **carrusel que rota solo**: QR ↔ carta, sin que el operador toque nada.

## Decisiones de alcance (grilling 29/12)

- **Qué muestra la carta:** *un rubro por vez, rotando* — Lomos, después Pizzas, después Empanadas…,
  con **precios grandes y legibles** a ~1 m. No la carta completa de una (no entra en 11.6").
- **Cómo se elige QR vs carta:** *alternan solos*. No hay ajuste ni botón: el idle rota entre el QR y
  los rubros por su cuenta. (Erik descartó un selector manual y la reflexión en edición.)

## Qué hace

El idle deja de ser una pantalla y pasa a ser una **secuencia de slides que avanza con un timer**:

1. **Slide QR** (~15 s): la pantalla actual de VO-34 (marca grande + "Recién hecho cada noche" + tarjeta
   con QR al WhatsApp). Es el ancla del carrusel.
2. **Slides de carta** (~9 s c/u): un rubro por slide. Título del rubro + sus productos disponibles con
   precio, en columnas, tipografía grande.
3. Al terminar los rubros, **vuelve al QR** y repite. El QR reaparece cada pocos rubros para que el CTA
   "pedí desde casa" no quede sepultado (a confirmar la cadencia exacta en el prototipo).

Cualquier cambio de estado del pedido (empieza a cargarse, cobro, "¡Gracias!") **corta el carrusel** y
muestra lo de VO-34; al volver a idle, el carrusel arranca de nuevo. El carrusel vive **solo en el modo
idle**.

## Rubros grandes (el caso difícil)

Pizzas son ~20 variantes y no entran legibles en una slide. Regla: si un rubro no entra en una slide
(máx. ~12 ítems, 2 columnas), **se parte en varias slides numeradas** ("Pizzas · 1/2", "Pizzas · 2/2"),
cada una con su timer. Nada de achicar la letra hasta que entre todo.

## Datos

- Reusa **`listarRubros()`** y **`listarProductos()`** (`src/lib/db/`). Solo lectura, **sin escritura**.
- Muestra **solo productos `disponible = true`**: lo que no se vende no va a la pantalla del cliente.
- Un rubro **sin productos disponibles no genera slide**.
- Orden: el de la carta (rubro por `posicion`, producto por `posicion`) — el mismo que ya usa el admin.
- Precios formateados en pesos (`$17.600`) con `dinero.ts`.

## Criterios de aceptación

1. En idle, la pantalla **rota sola** entre el QR y los rubros, sin intervención del operador.
2. Cada slide de rubro muestra **su nombre y sus productos disponibles con precio**, legibles a ~1 m.
3. Un rubro que no entra en una slide se **parte en slides numeradas**; no se achica la letra para forzarlo.
4. Solo aparecen productos **disponibles**; un rubro sin disponibles **no** aparece.
5. El QR **reaparece periódicamente** dentro del ciclo (no una sola vez cada varios minutos).
6. Cuando empieza a cargarse un pedido (o hay cobro / "¡Gracias!"), el carrusel **se corta** y se ve lo
   de VO-34; al volver a idle, **retoma**.
7. No hay parpadeo ni salto brusco entre slides; la transición es tranquila.
8. Liviano: corre fluido en el i5-2520M (solo texto, sin imágenes pesadas; timers simples).

## Cómo verificar

- En Chrome, abrir `/admin/mostrador` sin pedido → ver el carrusel rotar QR → rubros → QR.
- Marcar un producto como no disponible en el admin → esa línea desaparece del visor (al refrescar).
- Dejar un rubro sin productos disponibles → su slide no aparece.
- Empezar a cargar un pedido en "Tomar pedido" → el visor corta el carrusel y muestra el pedido; vaciar
  el pedido → vuelve el carrusel.
- Caso de error: si la base no responde al leer la carta, el visor **no** debe caer — muestra al menos
  el QR (igual que el `.catch` de la config en VO-34).

## Fuera de alcance

- Selector manual QR/carta o ajuste en el admin (Erik lo descartó: alternan solos).
- Fotos de los productos (solo texto en v1; el equipo es viejo y la legibilidad manda).
- Reflejar la **edición** de un pedido en el visor (sigue sin reflejarse, decisión de VO-34).
- Descripciones largas de producto (van en la carta pública, no en la pantalla del mostrador).

## Plan técnico (borrador)

- `src/app/admin/mostrador/page.tsx`: además de la config, trae `listarRubros()` + `listarProductos()`
  (con `.catch` → vacío, como la config), arma `rubros` con sus productos disponibles y se los pasa al
  `Visor`.
- El `Idle` de `visor.tsx` pasa a ser un **carrusel**: arma las slides (QR + rubros, con chunking de
  rubros grandes) y rota con un timer (`setInterval`/timeout encadenado), respetando
  `react-hooks/refs` (timers y side-effects en efectos, no en render).
- Lógica pura y con test: la función que **parte los rubros en slides** (chunking) y arma la secuencia,
  en un módulo aparte de `src/lib/mostrador/`, con su `.test.ts`.
- Sin cambios de schema, sin migraciones, sin escritura.

## Estado de implementación (29/12/2026, sesión [3e2440])

### Qué se hizo
- `src/lib/db/carta.ts` (`listarCartaVisor`): rubros activos + productos disponibles, agrupados en
  orden; rubro sin disponibles no aparece. Mismo criterio que `app/menu`. Solo lectura.
- `src/lib/mostrador/carrusel.ts` (`construirSecuenciaVisor`): función pura que arma la secuencia
  (QR + rubros, partiendo los grandes en páginas numeradas, con el QR intercalado), con test
  (`carrusel.test.ts`, 5 casos). Sin rubros → solo QR.
- `visor.tsx`: el `Idle` pasó a ser un **carrusel** (`SlideQr` = lo de VO-34, `SlideCarta` = rubro con
  precios en 2 columnas). Rota con `setTimeout` encadenado (QR 15s, carta 9s), respetando
  `react-hooks`. Si la secuencia es solo QR, no rota.
- `page.tsx`: trae la carta con `.catch(() => [])` y arma la secuencia server-side.

### Verificación (Chrome, localhost — 29/12)
- ✅ Prototipo navegable revisado (Lomos y Pizzas 1/2 entran holgados y legibles).
- ✅ En `/admin/mostrador`: el carrusel rota solo, QR → rubros con **productos y precios reales**
  (p. ej. "Sandwiches de milanesa" $14.000 / $15.000), en dos columnas, igual al prototipo.
- `tsc`/`lint`/`build` ✓ (0/0), **212 tests** (5 nuevos del carrusel).

### Falta
- **Verlo en la 2ª pantalla física** de 11.6" (va con VO-33, junto al resto del visor).
- **Caso "corta con pedido en vivo y retoma"**: la lógica es la misma de VO-34 (el `Idle` se desmonta
  cuando llega un pedido y se remonta al volver a idle), ya verificada; no se reprobó con dos ventanas.
- Ajuste fino de **tiempos (15s/9s)** y **cadencia del QR** (cada 3 rubros) recién con la pantalla real.
