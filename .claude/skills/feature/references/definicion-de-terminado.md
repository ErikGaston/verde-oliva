# Definición de terminado (DoD)

Una feature está terminada cuando **todo** esto es cierto, con evidencia en `07-qa.md`:

## Producto
- [ ] Cada criterio de aceptación del PRD verificado (cómo y con qué resultado).
- [ ] El copy es el aprobado en `03-ux.md`, en rioplatense, sin prometer lo que no cumple.
- [ ] Lo que quedó afuera está escrito en `08-cierre.md`.

## UX/UI
- [ ] Funciona a 360 px, 768 px y escritorio.
- [ ] Estados vacío, cargando, error y parcial implementados.
- [ ] Foco visible, `aria-label` en botones de ícono, targets ≥ 44 px en mobile, labels asociados.
- [ ] Respeta `prefers-reduced-motion`. Sin clichés de la lista de `ui-ux`.
- [ ] Usa los tokens de diseño (sin hex sueltos).

## Código
- [ ] `npx tsc --noEmit` sin errores.
- [ ] `npm run lint` sin errores **nuevos** (los preexistentes, listados aparte).
- [ ] `npm run build` OK.
- [ ] Sin `any`, sin `console.log` de debug, sin secretos en código ni logs.
- [ ] Endpoints de admin verifican sesión en el servidor (no solo ocultan el link).
- [ ] Input de rutas públicas validado y sanitizado en el servidor; consultas por el ORM.
- [ ] Dinero en centavos/`numeric`; fechas en `America/Argentina/Cordoba`.
- [ ] Tests para la lógica pura nueva (total del pedido, validaciones, cálculos).
- [ ] Review del tech-lead sin 🔴 ni 🟠 abiertos.

## Datos
- [ ] Cambios de schema en una migración versionada de **Drizzle**, no aplicada a producción sin
      pedido de Erik.
- [ ] Ninguna consulta nueva expone datos de un cliente a otro ni al público.

## Documentación
- [ ] `docs/` actualizado (funcionalidades, técnico, deuda, decisiones según corresponda).
- [ ] Índice de `docs/features/README.md` al día.
