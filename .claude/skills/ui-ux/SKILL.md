---
name: ui-ux
description: Criterio de diseño UI/UX de Verde Oliva (sistema web de una rotisería; dos usuarios: el cliente que pide desde el celular y el dueño/empleado que gestiona desde el admin en una terminal POS táctil). Usala SIEMPRE antes de crear o modificar cualquier interfaz — landing, catálogo/menú, flujo de pedido, panel admin (productos, pedidos, reportes), componentes, tokens — y cuando pidan "mejorar el diseño", "hacerlo más lindo/profesional", revisar UI, accesibilidad, contraste, animaciones o mobile. Prohíbe el diseño genérico de IA y obliga a definir objetivo, jerarquía y estados antes de codear.
---

# Diseño de Verde Oliva

Referencia de calidad: productos como Linear, Stripe y las buenas apps de pedidos — no las plantillas
de landing que genera la IA. Diseñamos para **dos usuarios distintos**:

- **El cliente**: mira el menú y pide **desde el celular**, apurado y con hambre. Tiene que entender
  cómo pedir en segundos.
- **El dueño/empleado**: gestiona productos y pedidos en el **admin**, muchas veces en un rush del
  local, **desde la terminal POS táctil** (ver abajo). Necesita velocidad y cero ambigüedad, no
  decoración.

## Antes de codear cualquier pantalla

1. **Objetivo**: ¿a qué viene el usuario a esta pantalla? Una sola acción principal.
2. **Jerarquía**: qué se ve primero, segundo, tercero. Todo lo demás, subordinado.
3. **Estados**: diseñá los cinco antes de escribir el feliz: vacío, cargando, error, parcial, éxito.
4. Recién ahí, layout.

## Clichés prohibidos (diseño «de IA»)

- Gradientes violetas/aqua porque sí. Fondos con blobs de colores.
- Grillas de cards con un ícono genérico arriba de cada una.
- Emojis como decoración (✦, 🚀, «✨ Más popular»).
- Glassmorphism/neumorphism sin razón. Sombras exageradas.
- Copy de manual: «Potenciá tu negocio», «La solución definitiva».
- Todo centrado, todo con el mismo peso visual, sin jerarquía real.

## Dos superficies, dos reglas de layout

**Parte pública → mobile-first.**
- **360 px primero**, después escritorio. La parte pública se usa casi toda desde el celular.
- Targets ≥ 44 px. El botón de «Agregar al pedido» y el de «Pedir por WhatsApp», imposibles de errar.
- El carrito se arma en la página (sin recargar) y el flujo **termina abriendo WhatsApp** con el
  pedido ya redactado. La web no guarda el pedido: el cierre es el mensaje de WhatsApp.

**Admin → touch-first en la POS del local.**
- Corre en una **terminal POS táctil VYSE S600** a **1366×768** (resolución baja, pantalla chica) con
  un **i5 viejo**. Diseñar para esa pantalla, no para un monitor grande.
- **Táctil, no mouse**: targets grandes (≥ 44 px, de preferencia más), nada que dependa de `hover`
  ni de clic derecho. Acciones frecuentes (tomar pedido, cambiar estado) a un toque.
- **Front liviano**: la máquina es modesta; evitar animaciones pesadas y re-renders de más.
- La terminal tiene una **segunda pantalla de cara al cliente (11.6")**: oportunidad futura de
  mostrarle el pedido y el total. No es del MVP; si se diseña, va aparte del panel del operador.

## Tokens

- Colores, tipografías y espaciados en **tokens centralizados** (Tailwind). **Nada de hex sueltos** en
  componentes. Si falta un token, se agrega al sistema, no se hardcodea.
- Un set de estados consistente (éxito, error, atención) reutilizado en toda la app.

## Copy

- Español rioplatense, corto, verbos concretos. «Pedir por WhatsApp», no «Finalizar transacción».
- Errores en criollo: qué pasó y qué hacer. Nunca un código crudo.
- Estado vacío que **enseña** qué hacer, no un «No hay datos».

## Accesibilidad (medida, no de palabra)

- Contraste calculado de cada combinación nueva (mínimo AA).
- Foco visible en todo lo interactivo. Labels asociados a cada input. `aria-label` en botones de ícono.
- Respetar `prefers-reduced-motion`.

