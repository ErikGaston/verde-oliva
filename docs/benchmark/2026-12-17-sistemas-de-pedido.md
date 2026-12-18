# Benchmark — Sistemas de pedido (público + admin)

> **Última revisión:** 2026-12-17 · **Relevado por:** sesión de Claude Code, con Erik.

Relevamiento sobre **sistemas completos, buenos y conocidos** para las dos superficies nuevas de
Verde Oliva que el legacy (POS de escritorio) no cubre: **la cara pública** (el cliente arma el
pedido) y **la cola de pedidos del admin**. El legacy sirvió para el dominio (qué productos, qué
flujos); acá se mira **cómo** lo resuelven los que ya lo hicieron bien.

Recordar la arquitectura decidida (ver `docs/tecnico/`): la **web pública no persiste** el pedido —
lo arma en el cliente y lo **envía por WhatsApp** (deep link); los datos del cliente los carga el
**operador** en el admin. No hay pago online.

---

## 1. Referencias relevadas

| Sistema | Qué es | Cómo se relevó | Fuente |
|---|---|---|---|
| **PedidosYa** | Marketplace de delivery dominante en Argentina | Recorrido en vivo (Chrome) de la ficha de un local real, 17/12/2026 | `pedidosya.com.ar` (ficha de local) |
| **Fudo** | POS gastronómico en la nube, argentino, completo | Web oficial + reseñas | [fu.do](https://fu.do/es-ar/) · [ComparaSoftware AR](https://www.comparasoftware.com.ar/fudo) |
| **Uber Eats** | Delivery global, referencia de UX | Centro de ayuda + prensa | [uber.com](https://www.uber.com/us/es/uber-eats-order-summary) |
| **KDS (pantalla de cocina)** | Estándar de cola de cocina | Documentación de proveedores | [Qamarero](https://qamarero.com/kds) · [Lightspeed](https://lightspeedhq.com/es/tpv/restaurant/kitchen-display-system) |
| **UX de pedido online** | Investigación de usabilidad | Research + guías | [Baymard](https://baymard.com/industries/food-delivery-and-takeout-ux) · [Chowbus](https://www.chowbus.com/blog/restaurant-online-ordering-best-practices) |

> Dato de contexto: muchos locales reales (ej. [La Rotisería Luján](https://larotiserialujan.com.ar/),
> consultado 17/12/2026) **no tienen flujo propio**: su "Hacé tu pedido" apunta a PedidosYa + WhatsApp.
> Es exactamente lo que Verde Oliva quiere evitar (comisión del marketplace, cliente que queda en la app).

---

## 2. Cara pública — el cliente arma el pedido

### Flujo real observado (PedidosYa, 17/12/2026)

Header del local (nombre, rating, horario "ABRE A LAS…") → **buscador de productos** → **chips de
categorías con scroll horizontal** (barra pegajosa) → **grilla de cards** de dos columnas (foto,
nombre, descripción corta, precio, badge "Más vendido") → **panel "Mi pedido" fijo a la derecha** →
al tocar un producto, **pide la dirección antes de dejar sumarlo** al carrito.

### Patrones

**Piso** (lo que el cliente ya espera; si falta, molesta):
- Menú por **categorías navegables** + **buscador**.
- Card con **foto, precio claro y descripción corta** (Baymard: sin foto/precio claro sube el abandono).
- **Carrito siempre visible y editable desde el propio carrito** (cambiar cantidad / quitar sin volver atrás).
- **Sin obligar a crear cuenta** — checkout como invitado (Baymard: forzar registro es causa top de
  abandono). Encaja con Verde Oliva, que no maneja cuentas de cliente.
- **Elegir envío o retira**; si es envío, **costo visible antes de confirmar**.
- **Tiempo estimado realista** y aviso si el local está cerrado.

**Diferencia** (lo que hacen bien los mejores):
- **Aclaración por ítem** (ej. "sin cebolla") además de una nota general del pedido.
- **Validación de edad** para alcohol (PedidosYa la separa en su propia sección).
- Uber Eats: en **retira** deja claro "saltás la fila" y da seguimiento del estado.

**Oportunidad** (lo que casi nadie resuelve bien para una rotisería chica):
- No gatear **todo** el menú en la dirección como PedidosYa: dejar **ver el menú libre** y pedir la
  dirección recién al elegir "envío" en el cierre. Menos fricción.
- Cierre muy corto **sin pago**: como Verde Oliva manda el pedido por **WhatsApp**, el "checkout" es
  armar el mensaje y abrir WhatsApp. Más rápido que cualquier app.

**Qué evitar** (antipatrones reales):
- **Propina / extras marcados por defecto**: Uber Eats, Rappi y PedidosYa fueron oficiados por el
  Sernac (Chile, 2024) por dejar la propina premarcada ([fuente](https://www.sernac.cl/portal/604/w3-article-83827.html)).
  No aplica directo (no hay pago online), pero la lección es: nada precheckeado que cueste plata.
- **Checkout de muchas páginas** (Chowbus: una sola pantalla o pasos claros).
- **Pedir datos de más** (regla de seguridad del proyecto: solo lo necesario para preparar y entregar).

### Recomendación para Verde Oliva (pública)

Menú en una página con **categorías pegajosas + buscador**, cards con **foto/precio**, **carrito
lateral editable**. El "cierre" arma un **mensaje de WhatsApp** con: items + cantidades + aclaración
general y por ítem, **tipo de entrega** (retira / envío), **hora deseada**, y si es envío, zona +
dirección. Todo del lado del cliente; la web no guarda nada. Mobile-first (probar a 360 px).

---

## 3. Admin — cola de pedidos entrantes

### Lo que hace Fudo (completo y conocido)

POS en la nube argentino: toma de pedidos desde mozo/mostrador, **módulo de cocina (KDS)** con los
pedidos en pantalla ordenados y con tiempos, carta QR, tienda online propia, bot de WhatsApp, e
integra PedidosYa/Uber Eats/Rappi en una sola pantalla, más stock, caja y facturación AFIP. Reseñas
([ComparaSoftware](https://www.comparasoftware.com.ar/fudo)) marcan **fricción con modificadores**
como su punto flojo → lección: los modificadores tienen que ser **simples**.

### Estándar de KDS (pantalla de cocina)

[Qamarero](https://qamarero.com/kds) y Lightspeed coinciden en: **3 estados — pendiente → en
preparación → listo**, se **avanza tocando la pantalla**, con **código de color** por estado y
**aviso automático** al pasar a "listo".

### Recomendación para Verde Oliva (admin)

Una **cola de pedidos** que una lo que el operador toma en el **mostrador** y lo que llega por
**WhatsApp** (el operador lo transcribe / lo carga). Estados mínimos: **pendiente → en preparación →
listo → entregado** (+ cancelado). **Táctil**, targets grandes, **código de color**, **aviso sonoro**
al entrar un pedido (el operador no mira la pantalla fija). Pensado para la terminal POS real:
**VYSE S600, 1366×768, i5-2520M (2011)** → front liviano, sin depender de hover, sin asumir máquina
potente. Modificadores/aclaraciones simples (lección de Fudo).

### Restricción de hardware (el POS real manda)

El admin corre sobre la terminal real del local (spec confirmada por Erik el 17/12/2026, de la
publicación de compra): **VYSE S600 doble pantalla táctil (15.6" operador + 11.6" cliente), 1366×768,
Intel i5-2520M (2 núcleos, 2011), 8 GB DDR3, 256 GB en HDD mecánico, Windows 10 "beta en inglés",
táctil capacitiva 10 puntos**. De acá sale una regla, no una preferencia:

- **Admin liviano = requisito, no gusto.** Un i5 de 2011 + HDD + 8 GB corriendo Chrome está más
  exigido que la app nativa vieja. El admin va **Server Components por defecto, mínimo JavaScript en
  el cliente**, sin animaciones pesadas ni imágenes grandes, bundle chico. Diseñar para **1366×768**,
  targets táctiles grandes, sin hover.
- **Comparación con el legacy (lo que cambia sobre este equipo):** el sistema viejo era **nativo y
  local** (SQL Server en la misma PC) → liviano y **offline**. El nuevo es **web sobre Railway (nube)**
  → más pesado en el navegador y, sobre todo, **depende de internet**: si se cae la conexión, el
  mostrador queda sin admin. No invalida el modelo decidido (web + WhatsApp), pero exige **conexión
  confiable en el local** y conviene un plan B manual si se cae.
- **SO "beta en inglés":** riesgo de locale/teclado/actualizaciones; no bloquea una web app (lo
  visible lo controlamos en español), pero es deuda de entorno a vigilar.
- **Si se pone lento:** el salto más barato es **SSD** (soporta), no más RAM — el cuello es el disco.

> El detalle de estos riesgos como deuda técnica vive en `docs/tecnico/deuda-tecnica-y-riesgos.md`.

---

## 4. Decisiones de Erik tomadas en este relevamiento (17/12/2026)

Estas son **decisiones**, no propuestas. El detalle de implementación vive en `docs/producto/` y
`docs/tecnico/`; acá quedan registradas con su porqué.

1. **Impresión de ticket: sí.** El admin imprime **2 copias** al cerrar un pedido —una para el local
   y una para el cliente— como hace el sistema de hoy. **No abre cajón de dinero** (no hay cajón por
   ahora), pero el diseño lo deja contemplado para el futuro.
   *Implicación técnica abierta:* imprimir en impresora térmica **desde el navegador** no es directo;
   requiere resolver un puente local (impresión del SO / app puente). Queda como riesgo a diseñar en
   `docs/tecnico/`.
2. **Zonas de envío: 2 o 3 por ahora, cargables por el admin.** No se hardcodean. El admin da de alta
   **zona (nombre del lugar) + precio**; en el pedido se elige la zona por **select / autocomplete**
   (a futuro, botones para que sea más rápido) y el **precio lo toma de la zona**. Reemplaza el hack
   del legacy, que modelaba el envío como "productos" ENVIO1/ENVIO2.
3. **Hora del pedido: el cliente puede indicar una hora.** Va incluida en el **mensaje de WhatsApp**
   (coherente con que la web no persiste).

---

## 5. Qué no se relevó / pendiente

- No se recorrió en vivo el **checkout final de Rappi/Uber Eats** (requieren login/ubicación) ni un
  **demo del admin de Fudo** (requiere cuenta). Si hiciera falta más profundidad en alguno, se amplía.
- Los **estados exactos del KDS de Fudo** no están documentados públicamente; se usó el estándar de
  KDS (pendiente/en preparación/listo) como referencia, no la implementación puntual de Fudo.
