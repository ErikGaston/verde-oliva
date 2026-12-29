# Requisitos no funcionales

> **Última revisión:** 2026-12-29

Las cualidades del sistema que no son "qué hace" sino "cómo tiene que comportarse": rendimiento,
disponibilidad, seguridad, etc. Varias ya viven como reglas en `.claude/rules/`; acá se consolidan y
se cruzan con los riesgos de [deuda-tecnica-y-riesgos](deuda-tecnica-y-riesgos.md).

## Rendimiento (el que más pesa)

El admin corre en el **POS VYSE S600**: i5-2520M (2 núcleos, 2011), 8 GB DDR3, **HDD mecánico**,
1366×768. Chrome ahí está más exigido que la app nativa vieja.

- **Server Components por defecto**; mínimo JS en el cliente; bundle chico.
- Sin animaciones ni imágenes pesadas en el admin.
- Diseñar a **1366×768**; targets grandes, sin hover (táctil).
- El admin **también se usa desde el celular** (VO-33): por debajo de 1024 px manda la variante
  `celular:` de Tailwind (`globals.css`), que solo suma clases; la POS no cambia. Es solo `screen`,
  para que el ticket impreso en 80 mm no tome ese layout. Pantalla nueva del admin → probarla también
  a 360 px.
- Si se pone lento, el salto barato de hardware es **SSD**, no RAM (el cuello es el disco → riesgo N9).
- La cara pública es **mobile-first** (probar a 360 px); importa el peso en redes móviles.

## Disponibilidad y conectividad

- El legacy era nativo + SQL Server local → funcionaba **offline**. El nuevo es web sobre Railway
  (nube): **necesita internet** en el local (riesgo N10).
- **Offline no está soportado en el MVP.** Mitigación: conexión confiable en el local + **plan B
  manual** (anotar el pedido y cargarlo después) para la hora pico.
- No hay compromiso de SLA; es una herramienta de un solo local.

## Seguridad

Detalle en `.claude/rules/03-seguridad-y-produccion.md`. En una línea:
- Admin protegido con **Auth.js**; cada Server Action / route handler del admin **verifica la sesión**
  en el servidor (no alcanza con esconder la ruta).
- Contraseñas **hasheadas** (bcrypt/argon2), nunca en texto plano como la tabla `Usuario` del legacy.
- Secretos solo en el servidor; nada sensible en `NEXT_PUBLIC_`; no loguear el connection string.
- **Validación en el servidor** de todo lo que carga el operador; consultas por el ORM /
  parametrizadas (riesgo N7).
- La web pública no escribe en la base: **sanitizar** lo que se inserta en el deep link de WhatsApp.

## Privacidad (datos de clientes finales)

Datos personales bajo **Ley 25.326** (detalle en `.claude/rules/03`).
- La web pública **no recolecta ni guarda** datos; el cliente los manda por WhatsApp. En la base, los
  datos de contacto/entrega los carga el operador.
- Guardar **solo lo necesario** para preparar y entregar; no loguear teléfonos/direcciones completos;
  no exponer pedidos de un cliente a otro ni al público.

## Localización y formato

- **Español rioplatense** en todo texto visible.
- Zona horaria **`America/Argentina/Cordoba`**; nunca calcular "hoy" con `toISOString()` (UTC).
- **Dinero** en enteros (centavos) o `numeric`, nunca `float` ni el `int` de pesos del legacy.

## Usabilidad / accesibilidad táctil

- Admin **táctil**: botones grandes, sin depender de hover ni de precisión de mouse.
- Flujo de carga de pedido pensado para la velocidad de la hora pico.

## SEO y cara pública

- La landing/catálogo la ve un cliente real: **metadatos básicos** (título, descripción, Open Graph
  para compartir por WhatsApp) y buen rendimiento en móvil.
- Precios, disponibilidad y tiempos mostrados tienen que ser **los reales** (regla de producto).

## Compatibilidad

- Objetivo principal del admin: **Chrome sobre Windows 10** en el POS (riesgo N11: Windows en versión
  beta en inglés → vigilar locale/teclado/updates).
- Público: navegadores móviles actuales.

## Costo

- Railway no tiene corte automático: se arranca en Hobby con **usage limit ~USD 15-20** como tope
  (riesgo N6). Subirlo se decide y se documenta.
