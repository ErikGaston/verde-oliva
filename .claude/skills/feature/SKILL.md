---
name: feature
description: Proceso completo de punta a punta para una funcionalidad de Verde Oliva — encuadre, PRD, diseño UX/UI, plan técnico, implementación, code review, QA y documentación, con aprobación de Erik antes de programar y antes de publicar. Usar cuando Erik pide una funcionalidad nueva o un cambio grande ("hagamos X", "quiero que el sistema haga Y", /feature).
argument-hint: <descripción de la funcionalidad>
---

# /feature — de la idea al código

Funcionalidad pedida: **$ARGUMENTS**

Vos (la sesión principal) sos el **orquestador**. Los subagentes no pueden lanzar otros subagentes:
la coordinación es tuya. Cada fase la hace un especialista de `.claude/agents/`, y cada fase deja un
documento en `docs/features/NNN-slug/`. Nada se programa sin el **Gate 1** y nada se commitea ni se
publica sin el **Gate 2**.

```
0 Encuadre ─▶ (1 Referencias) ─▶ 2 PRD ─▶ 3 UX/UI ─▶ 4 Plan técnico ─▶ ⛔ GATE 1 (Erik aprueba)
   (vos)         (vos, opc.)     product-   ux-        tech-lead
                                 manager    designer
                                                                        │
  ⛔ GATE 2 (Erik aprueba) ◀─ 8 Cierre ◀─ 7 QA ◀─ 6 Review ◀─ 5 Desarrollo
                               documentor  qa-     tech-lead  developer
                                           engineer
```

## Elegí el tier antes de arrancar (y decíselo a Erik en una línea)

Dos formas de correr este proceso. La diferencia es **cuántos subagentes spawnás**: cada spawn cuesta
tokens y, con la misma tarea y el mismo modelo, no mejora la respuesta (guía de Anthropic sobre
subagentes). Spawná solo lo que agrega algo.

- **Completo** — funcionalidad nueva, ambigua o **sin diseño aprobado**. Las 9 fases, un subagente por
  fase, como el diagrama de arriba.
- **Compacto** — hay **mockup aprobado** (en `docs/benchmark/mockups/diseno-final/`) y el scope es
  chico y acotado (un ABM, una pantalla ya diseñada, un incremento de algo ya aprobado):
  - **Salteás** Fase 1 (benchmark), 2 (PRD) y 3 (UX): el mockup aprobado **es** el diseño.
  - **El orquestador (vos) codea inline.** No spawnás `developer`, ni `tech-lead` para el review, ni
    `qa-engineer` si el cambio se verifica con comandos (`tsc`/`lint`/`build` + leer el diff). Hacer
    eso con un subagente no mejora el resultado y gasta tokens de más.
  - **Mantenés siempre**: Gate 1 (sobre el mockup), QA (tsc/lint/build + cada criterio, inline) y
    Gate 2. Un `00-encuadre.md` que registre proceso + Gate 1 + QA + Gate 2 alcanza como rastro; no
    spawnás `documentor` salvo que haya que actualizar `docs/producto` o `docs/tecnico`.
  - **Regla de corte:** si en el medio aparece ambigüedad de alcance o una decisión de datos/seguridad
    no trivial, **frená y subí a completo** (o al menos spawneá `tech-lead` para el plan). El compacto
    es para lo que ya está decidido, no para improvisar.

Si dudás entre los dos, es completo.

## Fase 0 — Encuadre (vos, ~10 min)
1. Leé `docs/README.md`, el doc de decisiones y la deuda técnica (`docs/`), y `docs/features/README.md`
   (¿ya existe algo parecido?). Si falta contexto del dominio, mirá el legacy `VerdeOliva/`.
2. Si el pedido es ambiguo, hacé **hasta 3 preguntas** concretas con AskUserQuestion, con la opción
   recomendada primero. Si no lo es, no preguntes.
3. Creá `docs/features/NNN-slug/` con `00-encuadre.md` (plantilla `references/plantillas/00-encuadre.md`)
   y sumá la fila al índice con estado `🔍 investigando`.

## Fase 1 — Referencias → skill `benchmark` (opcional)
Si la feature toca la experiencia del cliente (p. ej. el flujo de pedido online), corré **`/benchmark`**
para ver cómo lo resuelven apps de pedidos conocidas. Deja `01-mercado.md` con las fuentes (URL · fecha).
Para features internas del admin suele no hacer falta: decilo y saltala.

## Fase 2 — PRD → agente `product-manager`
Entrega `02-prd.md`: problema, usuario (admin vs cliente), alcance y no-alcance, historias con
**criterios de aceptación verificables** (Dado/Cuando/Entonces), métricas, reglas de negocio y riesgos.

## Fase 3 — UX/UI → agente `ux-designer`
Entrega `03-ux.md` (flujos, pantallas, **todos los estados**, copy final en rioplatense, mobile 360 px,
accesibilidad) y, si hay UI, `prototipo.html` estático para que Erik lo vea en el navegador.

## Fase 4 — Plan técnico → agente `tech-lead`
Entrega `04-plan-tecnico.md`: cambios de datos (migración **Drizzle en borrador**), API, componentes
Server/Client, **seguridad pública/admin**, tareas ordenadas con estimación, plan de pruebas y riesgos.

## ⛔ GATE 1 — aprobación de Erik
Resumen de una pantalla: qué se construye, qué NO, cómo se ve (link al prototipo), cuánto lleva,
riesgos. Preguntá con AskUserQuestion: **Aprobar** / **Aprobar con cambios** / **Frenar**. Registralo
en `00-encuadre.md`. Cambios → volvé a la fase que corresponda. Estado del índice: `✅ aprobada`.

## Fase 5 — Desarrollo → agente `developer`
- El developer carga las skills de conocimiento que correspondan: **`nextjs-react`** siempre, **`ui-ux`**
  si hay UI, **`datos-drizzle`** si toca datos.
- Antes de arrancar, `git status`: si hay cambios sin commitear de otra tarea, avisá. **Nunca push**
  sin pedido explícito (según cómo quede Railway, un push puede desplegar).
- Pasale el plan técnico completo y las tareas; puede ir por tandas si son muchas.
- Migraciones de Drizzle: se escriben, **nunca** se ejecutan contra producción.
- Entrega: código + `05-desarrollo.md` (qué se hizo por tarea, archivos, desvíos del plan).

## Fase 6 — Code review → agente `tech-lead`
Revisa el diff contra el plan y las reglas. Entrega `06-review.md` con hallazgos 🔴/🟠/🟡. Los 🔴 y 🟠
vuelven al developer; repetí hasta que no queden.

## Fase 7 — QA → agente `qa-engineer`
Verifica **cada criterio de aceptación**, tipos/lint/build, tests, mobile, accesibilidad, edge cases
y seguridad. Entrega `07-qa.md` con evidencia (comandos y salida). Fallas → developer → QA.

## Fase 8 — Cierre → agente `documentor`
Actualiza `docs/` (funcionalidades, técnico, deuda, decisiones), escribe `08-cierre.md` y pone el
índice en `🧪 lista para publicar`.

## ⛔ GATE 2 — publicar → skill `integracion`
Resumen: qué se hizo, evidencia de QA, desvíos, pendientes. Preguntá: **Commit + push** / **Solo
commit** / **Todavía no**. Con el OK, la entrega se hace con **`/integracion`** (validar → autorevisión →
commit con convención → push a `development` → verificar deploy). El deploy a producción **solo** con
pedido explícito. Después: índice en `🚀 publicada` con fecha.

## Reglas del proceso
- **Nada inventado**: cada dato de terceros, precio o límite con fuente y fecha.
- Cada subagente recibe contexto completo pero **acotado**: ruta de la carpeta de la feature,
  documentos previos y la skill que tiene que cargar. No le pidas que «lea todo el proyecto», y
  **pedile un resumen corto de vuelta** ("ask for short summaries back", guía de Anthropic) para que
  su salida no te llene el contexto.
- Si una fase descubre que la feature no conviene, **se para y se le dice a Erik** con el dato. Frenar
  a tiempo también es un resultado.
- Para una feature chica con diseño aprobado, usá el **tier compacto** (ver arriba): nunca saltees el
  Gate 1 ni el QA, y decile a Erik qué tier elegiste y por qué.
- Al terminar cada fase, contale a Erik en una línea qué salió y seguí.

Plantillas: `references/plantillas/`. Definición de terminado: `references/definicion-de-terminado.md`.
