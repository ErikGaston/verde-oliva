# Benchmark — Landing pública (versión desktop + más info)

> **Última revisión:** 2026-12-23 · **Relevado por:** sesión de Claude Code, con Erik.
> Actualizado 23/12: email de contacto `info@somosverdeoliva.com.ar` + Instagram `@verde.oliva1` (§4).

Erik pidió (23/12/2026): la landing hoy es **mobile-first** y en web se ve como una **columna angosta
centrada con bordes blancos**. **La mobile queda como está** (aprobada); se suma una **versión desktop
amplia y agradable**, **más info** y el **mapa del local**. Este doc releva qué ponen las landings de
restaurantes/rotiserías y cómo son sus layouts desktop, y propone la estructura para Verde Oliva.

> Esto es **funcionalidad nueva** sobre la landing (VO-17, ya hecha) → se construye con **`/feature` +
> Gate 1** (Erik aprueba el diseño antes del desarrollo). La landing la tiene el **lane público**; el
> build lo toma esa sesión, no la de docs. Este doc alimenta el Gate 1, no lo reemplaza.

---

## 1. Qué pone una landing de restaurante (el piso)

Coinciden casi todas las guías ([Toast](https://pos.toasttab.com/blog/7-things-restaurant-websites-need-to-include),
[DoorDash](https://merchants.doordash.com/en-us/blog/restaurant-homepage),
[Homebase](https://www.joinhomebase.com/blog/restaurant-website), consultadas 23/12/2026):

- **Menú visible** (no escondido): el 80 % de los clientes quiere ver el menú antes de decidir
  (estudio citado por Toast). Verde Oliva ya lo tiene en `/menu` → en desktop conviene un **CTA fuerte**
  y/o un **preview** de algunos platos en la landing.
- **Horarios + teléfono arriba**, sin scrollear. Teléfono **click-to-call**. *(Ya tenemos horarios.)*
- **Dirección en el home y en el footer de todas las páginas** (NAP: nombre-dirección-teléfono).
- **Ubicación con mapa**: lo estándar es un **Google Maps embebido** (Compartir → Insertar → iframe),
  **con la dirección en texto plano al lado** (por si el mapa no carga) y un **"Cómo llegar"** que abre
  Google Maps ([DoorDash SEO](https://merchants.doordash.com/en-ca/blog/restaurant-seo),
  [Google Maps Embed](https://developers.google.com/maps/documentation/embed/embedding-map)).
- **Simpleza**: sacar todo lo que no sirva al objetivo (informar + mandar al menú).

## 2. Cómo son los layouts DESKTOP (lo que hoy nos falta)

De los roundups de diseño ([Webflow](https://www.webflow.com/blog/create-restaurant-website),
[Hostinger](https://www.hostinger.com/tutorials/restaurant-website),
[Framer](https://www.framer.com/blog/restaurant-website-design-examples/), consultados 23/12/2026):

- **Hero ancho con foto de comida real** a sangre completa (full-bleed), tipografía clara encima,
  estado (abierto/cerrado) y **CTA al menú**. La foto hace el 80 % del trabajo.
- **Jerarquía visual**: foto del plato → descripción → botón (Slider Revolution).
- **Fondo neutro** para que la comida resalte (no competir con los platos). Encaja con nuestra paleta
  cream/oliva.
- **Secciones en varias columnas** en desktop (lo que en mobile va apilado): "Cómo pedir" en 3
  columnas, "El local" con mapa al costado.
- Galería para el menú; **hero de una sola foto** para la landing.

## 3. Propuesta para Verde Oliva (desktop; la mobile no cambia)

Breakpoint: desde ~`lg` (1024px) se activa el layout ancho; abajo queda la columna mobile actual.

1. **Hero ancho** (full-width, alto ~70vh): foto de comida real de fondo (lomos/pizzas) con overlay
   oliva, logo + "Verde Oliva", bajada, **badge abierto/cerrado** (ya existe), y botón **"Ver el menú"**
   grande. *(Falta el dato: fotos reales — ver §5.)*
2. **"Cómo pedir"** en **3 columnas** (hoy apilado): armá → envío/retiro → WhatsApp.
3. **"El local"** en 2 columnas: a la izquierda **mapa de Google embebido** (iframe); a la derecha
   **dirección en texto**, **"Cómo llegar"** (abre el mapa), **horarios**, **teléfono click-to-call** y
   **WhatsApp**.
4. **Preview del menú** (opcional, recomendado): 3-6 platos destacados ("Más pedidos") con foto/precio
   y CTA "Ver el menú completo".
5. **Franja de medios de pago**: efectivo / transferencia / tarjeta (de la ampliación) + "Pagás al
   recibir". Da confianza.
6. **Footer** con NAP consistente (nombre, dirección, teléfono) en todas las páginas.

> Todo lo de arriba es **progressive enhancement**: el mismo contenido, reacomodado y ampliado en
> desktop. No se toca el flujo (sigue mandando al menú y a WhatsApp; la web no persiste pedidos).

## 4. Datos reales del local (los pasó Erik, 23/12/2026)

- **Nombre:** Verde Oliva
- **Dirección:** Barrio Mi Valle Golf, Av. Olivares, X5101 Villa Parque Santa Ana, Córdoba
- **Teléfono:** 03513881552
- **Mapa:** https://maps.app.goo.gl/zoMjYFum9aFrifQ37
- **Instagram:** `@verde.oliva1` → https://www.instagram.com/verde.oliva1/ (cuenta del local, pasada por
  Erik 23/12/2026). Va en el **footer**; además es **posible fuente de fotos reales** para el hero.
- **Email de contacto/quejas:** `info@somosverdeoliva.com.ar` (creado 23/12/2026, reenvía al Gmail de
  Erik). Va en la landing como canal **por escrito**. ⚠️ **Solo recibe, no manda**: una respuesta
  saldría del Gmail personal, no de `info@`. Para quejas que haya que contestar, el canal principal es
  **WhatsApp** (`wa.me/5493513881552`); `info@` queda como alternativa de entrada. (Si más adelante se
  quiere responder *como* info@, hay que pasar a Zoho Mail, que sí envía.)

> Estos datos reemplazan los **de muestra** que hoy muestra la landing. También alimentan **VO-22
> (Configuración del local)**: cuando esa pantalla persista, el nombre/dirección/teléfono/WhatsApp
> salen de ahí, no hardcodeados.

## 5. A confirmar / falta el dato (antes de construir)

- **Número de WhatsApp (resuelto 23/12):** Erik confirma que `03513881552` **es el celular** de
  pedidos. Para el deep link `wa.me` se usa el formato internacional **`5493513881552`**
  (54 + 9 + 351 + 3881552). *(Dato de VO-22; lo usa también VO-16, el flujo público de WhatsApp.)*
- **Fotos reales de la comida:** el hero desktop vive de la foto. Hoy es un placeholder. Fuente
  natural: el **Instagram `@verde.oliva1`** (fotos propias del local → sin IA, coherente con la
  identidad). Falta elegir 1-2 buenas y conseguirlas en buena resolución (que Gabi las mande, o sacar
  nuevas con el celu). Sin foto, el hero queda con fondo liso (menos impacto).
- **Redes sociales (resuelto 23/12):** Instagram `@verde.oliva1`
  (https://www.instagram.com/verde.oliva1/) → va en el **footer**. ¿Facebook? falta el dato.
- **Mapa embebido:** el link corto `maps.app.goo.gl/...` sirve para el "Cómo llegar"; para el **iframe**
  embebido se saca el código desde Google Maps (Compartir → Insertar). Se resuelve en el build.

---

## Pendiente de indexar
Sumar este doc a [`../README.md`](../README.md) (índice de benchmark) — se hace coordinando, porque ese
índice lo editan varias sesiones.
