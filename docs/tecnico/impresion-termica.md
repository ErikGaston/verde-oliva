# Impresión térmica de tickets — decisión técnica (spike VO-11)

> **Última revisión:** 2026-12-22 · Sesión [8d8703]
> Resuelve el *cómo* técnico de la impresión (riesgo **N1** de
> [deuda-tecnica-y-riesgos.md](deuda-tecnica-y-riesgos.md)). **Es un spike:** decide el enfoque y deja
> el plan; la implementación real va con VO-11 + VO-8 enganchado a datos reales (post VO-1).

## El problema

El operador toma un pedido en el admin (POS) y tiene que **imprimir dos copias** en la **impresora
térmica** del local: la **comanda** (para la cocina) y el **comprobante** (para el cliente / el
reparto). El admin es una **app web (Next.js) que corre en Chrome** sobre el POS (VYSE S600, Windows
10, i5 viejo). La pregunta del spike: cómo imprime una web, idealmente **sin fricción** (sin que el
operador pelee con el diálogo de impresión en cada pedido, en un rush).

## Opciones evaluadas

### A. HTML + CSS `@media print` + Chrome en modo `--kiosk-printing` ✅ recomendado

El ticket se arma como **HTML** con una hoja de estilo `@media print` al ancho del papel (58 u 80 mm),
y Chrome se lanza con el flag **`--kiosk-printing`**, que **saltea el diálogo** e imprime a la
**impresora por defecto** del sistema (en Windows). Es el patrón que usan POS web conocidos
(Lightspeed lo documenta para impresión de recibos; ERPNext/soluciones similares lo usan).

- **Ventajas:** cero software extra, cero agente/servicio local, cero certificados. Liviano para el
  i5 viejo. Trivial de implementar (render del ticket + `window.print()`). La impresora térmica se
  usa como una **impresora normal de Windows** (driver del fabricante).
- **Desventajas / límites:** depende de que la térmica esté instalada como impresora de Windows con el
  tamaño de papel correcto; **no** controla por sí solo el **corte** del papel ni el **cajón de
  dinero** (eso lo resuelve el driver del fabricante —corte automático al fin de página— o, si hace
  falta control fino, la opción B). Hay que lanzar Chrome con el flag (un acceso directo en el POS).
  El soporte es de **Chrome en Windows**, no en Mac (no aplica: el POS es Windows).
- **Dos copias:** dos llamadas a imprimir, o una sola página con comanda + comprobante separados por
  un salto de página / corte.

### B. Agente local tipo QZ Tray (o PrinterWebSocket) — fallback

Un **servicio local** (QZ Tray) corre en el POS; la web le manda el trabajo por **WebSocket** y el
agente imprime con **ESC/POS crudo** (`Browser → App → WebSocket → QZ Tray → Impresora`). Da control
real de **corte de papel y cajón**, y funciona si la impresora lista "ESC/POS Emulation".

- **Ventajas:** control fino (corte, cajón, columnas exactas), impresión 100% silenciosa.
- **Desventajas:** hay que **instalar y mantener** el agente en el POS y configurar **certificados**
  para que no muestre prompts; más piezas que pueden fallar en una máquina modesta. QZ Tray es
  open-source con versión comercial soportada; `PrinterWebSocket` es una alternativa gratuita más nueva.

### C. Extensión de Chrome + native host (p. ej. Eagle/VYROX Silent Print)

Extensiones que interceptan el botón de imprimir y rutean a la térmica vía un host nativo. Descartada:
suma una dependencia de terceros poco auditada para algo que A ya resuelve.

## Decisión

**Arrancar con la opción A** (HTML + `@media print` + Chrome `--kiosk-printing`). Es la más simple,
sin dependencias, y adecuada para **un solo POS Windows** con la térmica como impresora del sistema.
**La opción B queda como fallback documentado**, a activar solo si en la prueba con hardware real
(VO-19) el corte, el cajón o el formato no se resuelven bien por driver.

Esto baja el riesgo N1 de "no sabemos cómo imprime una web" a "**enfoque conocido y probado, con
fallback claro**". El residual es **específico de la impresora** (corte/cajón), y se verifica en VO-19.

## Plan de implementación (para VO-11 + VO-8, post VO-1)

1. Componente de **ticket en HTML** (comanda y comprobante) con `@media print`: ancho del papel,
   tipografía monoespaciada legible, sin colores ni fondos (tinta térmica = negro), logos como texto.
2. Imprimir desde el dashboard: botón → arma las 2 copias → `window.print()` (o dos llamadas).
3. En el POS: acceso directo a Chrome con `--kiosk-printing` (y la térmica como impresora por defecto).
4. Probar en VO-19 con la impresora real: tamaño de papel, corte, legibilidad. Si falla el corte/cajón
   → activar opción B (QZ Tray) solo para el envío crudo del ticket.

## Falta el dato

- **Modelo exacto de la impresora térmica** que compró Gabi y **ancho de papel (58 vs 80 mm)**: define
  el ancho del CSS y confirma si soporta ESC/POS (para el fallback B). Se confirma en VO-19 (hardware,
  con Gabi). Hasta tenerlo, el CSS se parametriza por ancho.

## Fuentes (consultadas 2026-12-22)

- Chrome `--kiosk-printing` / impresión silenciosa de recibos: [Lightspeed X-Series support](https://x-series-support.lightspeedhq.com/hc/articles/25533857174299) · [ChurchSuite — silent browser printing](https://support.churchsuite.com/article/699-silent-browser-printing)
- QZ Tray (ESC/POS crudo, arquitectura WebSocket): [qz.io](https://qz.io/) · [QZ Tray wiki — Raw Printing](https://github.com/qzind/tray/wiki/What-is-Raw-Printing) · [dev.to — direct thermal printing without the print dialog](https://dev.to/ianstudios_ac9bc/solved-direct-thermal-printing-from-a-web-app-without-the-print-dialog-phplaravel-18ad)
- Alternativa gratuita: [PrinterWebSocket](https://tawsiftorabi.github.io/PrinterWebsocket)
