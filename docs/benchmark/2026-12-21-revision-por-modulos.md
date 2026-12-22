# Benchmark — Revisión por módulos

> **Última revisión:** 2026-12-21 · **Relevado por:** sesión de Claude Code (Erik ausente; decisiones
> abiertas quedan al final para que Erik las conteste).

Segunda pasada de benchmark, ahora **módulo por módulo** sobre los 11 módulos de
[producto/modulos.md](../producto/modulos.md), para dejarlos bien definidos antes de construir. La
primera pasada ([sistemas de pedido, 17/12](2026-12-17-sistemas-de-pedido.md)) cubrió a fondo la
**cara pública** y la **cola de pedidos del admin**; acá no se repite, se referencia y se agregan los
módulos nuevos (configuración, horarios, rubros, adicionales, pagos, clientes, reportes ampliados) y
el módulo de **fichaje** (RRHH).

Regla de la carpeta: cada dato con **fuente + fecha de consulta**; lo no confirmado se marca
**(no verificado)**. Lo que acá se **recomienda** no es decisión: se decide con Erik y se vuelca a
`docs/producto/` y `docs/tecnico/`.

---

## Referentes de esta pasada

| Referente | Qué es | Para qué lo miramos | Fuente (consultado 21/12/2026) |
|---|---|---|---|
| **Pedix** | Catálogo de venta por WhatsApp, argentino, sin comisión | El modelo exacto de Verde Oliva (pública) | [Infonegocios](https://infonegocios.info/plus/vender-por-whatsapp-es-mas-facil-pedix-acelera-el-proceso-catalogo-virtual-y-ventas-centralizadas) |
| **Toast** | POS gastronómico (EE.UU.) | Modificadores/adicionales y config de tienda | [Toast — Modifier Groups](https://support.toasttab.com/article/Creating-Modifier-Groups-and-Modifiers-1492803987509) · [Online Ordering Settings](https://support.toasttab.com/es-US/article/Online-Ordering-Advanced-Settings) |
| **Wix Restaurants** | Tienda/pedidos online | Horarios, mínimo de pedido, programación | [Wix — Pedidos](https://support.wix.com/es/article/wix-restaurants-agregar-y-configurar-pedidos-de-wix-restaurants) · [programación](https://support.wix.com/es/article/wix-restaurants-configurar-la-programacion-de-pedidos-en-pedidos-de-wix-restaurants) |
| **Square for Restaurants** | POS | Modificadores | [Square — Modifiers](https://squareup.com/help/us/en/article/6426) |
| **Lunchbox / Innovorder / Lightspeed** | Reporting de restaurantes | KPIs de reportes | [Lunchbox](https://support.lunchbox.io/en/articles/10394252-sales-analytics) · [Innovorder](https://www.innovorder.com/en/blog/how-to-use-the-reports-from-your-restaurant-cash-register-software) · [Lightspeed](https://lightspeedhq.com/blog/restaurant-kpis) |
| **PayFit / Holded / Factorial / Jibble** | Control horario / fichaje | El módulo de fichaje | [PayFit](https://payfit.com/es/control-horario/) · [Holded](https://www.holded.com/es/gestion-de-recursos-humanos/control-horario) · [Jibble](https://www.jibble.io/es) |
| **Humand** | Super-app de RRHH, argentina (Galperin) | Inspiración del fichaje (pedido de los dueños) | [Cronista](https://www.cronista.com/infotechnology/innovacion-it/de-buenos-aires-a-silicon-valley-asi-es-humand-la-app-que-esta-revolucionando-las-empresas-de-todo-el-mundo) |

> **Pedix (no verificado):** confirmamos que es un catálogo de WhatsApp sin comisión con ~3.000 tiendas
> y 2,5M de pedidos ([Infonegocios](https://infonegocios.info/plus/vender-por-whatsapp-es-mas-facil-pedix-acelera-el-proceso-catalogo-virtual-y-ventas-centralizadas)), pero **no** su detalle de
> horarios/zonas/mínimo. **Humand (no verificado):** es una super-app de RRHH con 30+ módulos para
> trabajadores operativos (retail, logística) ([Cronista](https://www.cronista.com/infotechnology/innovacion-it/de-buenos-aires-a-silicon-valley-asi-es-humand-la-app-que-esta-revolucionando-las-empresas-de-todo-el-mundo)); no se confirmó públicamente su módulo de fichaje. Para
> el fichaje se usan los patrones generales de control horario, bien documentados.

---

## Módulo 1 — Pública / Storefront
Cubierto en el [benchmark del 17/12](2026-12-17-sistemas-de-pedido.md) (menú navegable, buscador,
carrito lateral, checkout sin cuenta, envío/retira, aviso de cerrado). **Pedix confirma el modelo**:
catálogo por WhatsApp, sin comisión, canal propio.

**Refinamiento nuevo (config de tienda):** Wix y Toast permiten **mínimo de pedido**, **programar el
pedido** para más tarde y **bloquear fechas** (feriados) ([Wix](https://support.wix.com/es/article/wix-restaurants-agregar-y-configurar-pedidos-de-wix-restaurants)). Toast aclara que el **mínimo suele
aplicar solo a envío**, y cuenta para efectivo y tarjeta ([Toast](https://support.toasttab.com/es-US/article/Online-Ordering-Advanced-Settings)).
→ **Recomendación:** sumar **mínimo de pedido** (vive en Configuración) y decidir si aplica a envío
solo o a todo (ver Decisión D1). La "hora deseada" ya está decidida.

## Módulo 2 — Autenticación y usuarios
Poco que benchmarkear en el login. Lo relevante es **el alcance de permisos del rol `operador`**: los
POS (Toast, Square) separan permisos de **manager** vs **empleado** con granularidad (quién ve
reportes, quién anula, quién edita precios). Hoy el proyecto dice "admin hace todo; operador toma y
gestiona pedidos" — falta precisar qué **no** puede el operador. → Ver Decisión **D2**.

## Módulo 3 — Pedidos
Cubierto en el [17/12](2026-12-17-sistemas-de-pedido.md) (cola táctil, estados por color, KDS: avanzar
tocando + aviso al "listo"). Alineado con nuestro enum `en_preparacion → listo → [en_camino] →
entregado (+cancelado)`.

**Refinamientos:**
- **Aviso sonoro** al entrar un pedido nuevo (el operador no mira la pantalla fija): patrón estándar de
  KDS. → Decisión **D3** (recomendado: sí).
- **Adicionales** en la línea: ver Módulo 5.

## Módulo 5 — Productos, rubros y adicionales
**Rubros como entidad + orden del menú**: alineado con la gestión de menú de Wix/Toast, que permiten
**ordenar secciones e ítems** y programar su disponibilidad por hora/día
([Wix](https://support.wix.com/es/article/wix-restaurants-configurar-la-programacion-de-pedidos-en-pedidos-de-wix-restaurants)). Nuestra decisión (posición en rubros y productos) cubre el orden; la
**disponibilidad por horario** (ej. menú del mediodía) queda como futuro, no MVP.

**Adicionales (modificadores) — la lección clave:** Toast modela **grupos de modificadores**
(obligatorio/opcional, "sin cargo" para los obligatorios gratis, visibilidad por canal) y **advierte
que la complejidad se paga**: un grupo mal configurado genera pedidos incompletos
([Toast](https://support.toasttab.com/en/article/Required-Optional-Modifiers)). El benchmark del 17/12
ya marcó que **Fudo tiene fricción con modificadores** → **mantenerlos simples**. Nuestra decisión
(adicionales **sueltos con precio**, sin grupos obligatorios) es la lectura correcta de esa lección.
- **Lo que falta decidir:** si un adicional es una **lista global** (se tilda en cualquier ítem) o se
  **asocia a productos/rubros** (ej. "+cheddar" solo en hamburguesas/lomos). Toast lo asocia por
  ítem/grupo; es más correcto pero más trabajo. → Decisión **D4**.

## Módulo 6 — Zonas de envío
Decidido el 17/12 (nombre + costo, cargable). Wix suma **mínimo por zona** y radios/áreas
([Wix](https://support.wix.com/es/article/wix-restaurants-agregar-y-configurar-pedidos-de-wix-restaurants)).
Para Verde Oliva alcanza nombre + costo; el mínimo, si se suma, conviene **global** (en Configuración),
no por zona, para no complicar. → Atado a Decisión **D1**.

## Módulo 7 — Reportes
La ampliación (VO-28: top productos, por rubro/origen/zona, ticket promedio, % cancelados) **coincide
con el piso de la industria**. Los dashboards de referencia muestran: ventas totales, **cantidad de
pedidos**, **ticket promedio** (ventas ÷ transacciones), **top vendidos**, **% cancelados**, **horas
pico** y **comparación contra el período anterior**, con cortes diario/semanal/mensual
([Lunchbox](https://support.lunchbox.io/en/articles/10394252-sales-analytics) ·
[Innovorder](https://www.innovorder.com/en/blog/how-to-use-the-reports-from-your-restaurant-cash-register-software)).
- **Lo único que nos falta del piso:** **pedidos por hora/día (horas pico)** — útil para la dotación —
  y **comparar vs. período anterior**. → Decisión **D5** (recomendado: sumar horas pico).
- **Definir el "% cancelados"** como pedidos cancelados ÷ total del período (definición por pedido, no
  por reserva) para que no sea ambiguo ([ServMeco](https://www.servmeco.com/resources/important-restaurant-metrics)).

## Módulo 8 — Configuración del local + Módulo 9 — Horarios
Wix/Toast confirman que una tienda online necesita un "ajustes del comercio": **horarios**, **mínimo de
pedido**, **zonas**, **fees**, y **cierres por feriado/fecha**
([Wix](https://support.wix.com/es/article/wix-restaurants-agregar-y-configurar-pedidos-de-wix-restaurants)).
Nuestra config (nombre, nº WhatsApp destino, dirección, mínimo) + horarios semanales cubre el piso.
- **Falta decidir:** si además de los horarios semanales se contemplan **feriados / cierres
  excepcionales** (botón "cerrado hoy") y el **mínimo de pedido** (D1). → Decisión **D6**.

## Módulo 4 — Tickets / Impresión
Sin novedades sobre el 17/12 (2 copias comanda+comprobante, cajón futuro, el *cómo* técnico es el
riesgo). KDS: color por estado + aviso al "listo".

## Módulo 11 — Control horario / fichaje (RRHH, nuevo)
Los referentes de control horario (PayFit, Holded, Factorial, Jibble, Skello) coinciden en un piso:
- **Fichar entrada/salida** desde web/tablet/móvil, a veces con **geolocalización o selfie** para
  evitar que uno fiche por otro ([Holded](https://www.holded.com/es/gestion-de-recursos-humanos/control-horario) · [Jibble](https://www.jibble.io/es)).
- **Turnos** y **horas extra** ([PayFit](https://payfit.com/es/control-horario/)).
- **Reporte de horas** por empleado e **integración con liquidación de sueldos**
  ([TeamSystem](https://teamsystem.es/software-control-horario/)).
- Contexto legal: en varios países el **registro horario es obligatorio** (España lo exige por ley;
  AR tiene sus propias reglas laborales — **a confirmar con el contador de Gabi, no inventar**).

**Cómo cae sobre nuestras decisiones:**
- Fichaje **sin PIN** (decisión de Erik): va **contra el patrón** — casi todos los sistemas ponen
  PIN/biometría/geoloc **justamente** para evitar el "buddy punching" (fichar por un compañero), que es
  lo que ensucia las horas que después se liquidan. Es barato sumar un PIN después. → Reconfirmar en
  Decisión **D7**.
- Reporte **solo total de horas** (decisión de Erik): alcanza para un conteo simple, **pero una
  liquidación real en Argentina suele necesitar separar horas normales de extra (50/100 %) y
  nocturnas/feriado**. Si Gabi liquida "a ojo" por total, el total alcanza; si liquida formal, va a
  querer el desglose. → Decisión **D8**.
- **Exportar** las horas para el contador (CSV/PDF) es parte del piso. → Decisión **D9**.
- **Olvidos de fichar** (no marcó la salida) y **turnos que cruzan medianoche**: se resuelven con la
  **corrección manual del admin** (ya previsto) + guardar marcas crudas (ya decidido).
- **Riesgo de conexión:** como todo el admin corre en la nube (Railway), si se cae internet **no se
  puede fichar**. El sistema viejo era local/offline. Es la misma deuda ya anotada en
  `docs/tecnico/deuda-tecnica-y-riesgos.md`, pero pega más fuerte en fichaje (la hora de entrada no
  espera). Vale un plan B manual.

---

## Decisiones D1–D9 — RESUELTAS por Erik (21/12/2026)

> **Resueltas.** El volcado quedó en [modulos.md](../producto/modulos.md). Resumen: **D1** mínimo
> global, solo envío, configurable · **D2** operador toma/gestiona pedidos + ficha, resto solo admin ·
> **D3** aviso sonoro sí · **D4** adicionales **lista global** (sin asociar a rubro en el MVP) · **D5**
> horas pico sí · **D6** "cerrado hoy" sí · **D7** fichaje **con PIN** de 4 dígitos (hasheado) · **D8**
> liquidación por **total de horas mensual** (sin desglose) · **D9** export a **Excel `.xlsx`**.

Texto original de cada una (la recomendación iba primero):

- **D1 — Mínimo de pedido.** ¿Lo sumamos? Si sí, ¿aplica **solo a envío** (como Toast) o a todo? ¿Un
  mínimo **global** (en Configuración) o por zona? *(Rec.: sí, global, solo envío.)*
- **D2 — Permisos del rol `operador`.** Además de tomar/gestionar pedidos, ¿puede **ver reportes**,
  **editar productos/precios**, hacer el **aumento por rubro**, **cancelar/eliminar** pedidos? *(Rec.:
  operador toma/gestiona pedidos y ficha; productos, precios, zonas, reportes y usuarios solo admin;
  cancelar sí, eliminar solo admin.)*
- **D3 — Aviso sonoro** al entrar un pedido nuevo en la cola del admin. *(Rec.: sí.)*
- **D4 — Adicionales: alcance.** ¿Lista **global** (se tilda en cualquier ítem) o **asociados a
  productos/rubros** (ej. "+cheddar" solo en hamburguesas)? *(Rec.: asociados a rubro — más correcto;
  si urge simplicidad, global.)*
- **D5 — Reportes: horas pico.** ¿Sumamos **pedidos por hora/día** (para dotación) y comparación vs.
  período anterior? *(Rec.: sí a horas pico; comparación, después.)*
- **D6 — Feriados / cierres excepcionales** además del horario semanal (botón "cerrado hoy"). *(Rec.:
  sí, un toggle simple.)*
- **D7 — Fichaje sin PIN.** Confirmás que va sin PIN (sabiendo que permite fichar por otro y ensucia la
  liquidación), ¿o sumamos un PIN de 4 dígitos? *(Rec.: PIN; es barato y es el punto del módulo.)*
- **D8 — Reporte de horas: desglose.** ¿Alcanza el **total de horas**, o la liquidación de Gabi
  necesita separar **horas extra / nocturnas / feriado**? *(Rec.: preguntar a Gabi cómo liquida; si es
  formal, el desglose hace falta.)*
- **D9 — Exportar** reportes y horas para el contador: ¿CSV, PDF, o los dos? *(Rec.: CSV.)*

> Lo que Erik decida se vuelca a [alcance-mvp](../producto/alcance-mvp.md),
> [modulos](../producto/modulos.md), [modelo-de-datos](../tecnico/modelo-de-datos.md) y
> [`PRIORIDAD.md`](../../PRIORIDAD.md).

## Qué no se verificó
- Features exactas de **Pedix** (horarios, zonas, mínimo) y de **Humand** (módulo de fichaje): no hay
  fuente oficial consultada; se usaron patrones generales. Si hace falta, se recorre pedix.app y la
  doc de Humand en vivo.
- **Marco legal laboral argentino** del registro horario y de horas extra/nocturnas: **no se investigó**
  — es dato para el contador de Gabi, no para inventar acá.
