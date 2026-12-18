# Reglas del proyecto Verde Oliva

Se cargan en toda sesión abierta en `verde-oliva/`. Las que tienen `paths` en el frontmatter se
cargan solo cuando se trabaja con esos archivos. El contexto general está en `CLAUDE.md`; el detalle
del producto, en `docs/`; el conocimiento técnico, en `.claude/skills/`.

| Archivo | Qué cubre | Cuándo aplica |
|---|---|---|
| `01-fuentes-y-documentacion.md` | Dónde vive cada cosa, cómo se mantiene `docs/`, datos de terceros con fecha. | Siempre |
| `02-codigo.md` | Convenciones, validación y qué skill usar al tocar código. | Código de la app |
| `03-seguridad-y-produccion.md` | Producción (Railway/Postgres), secretos, datos de clientes. | Siempre |
| `04-prioridad.md` | `PRIORIDAD.md` como lista única: leerla al empezar, actualizarla al terminar. | Siempre |

Este proyecto usa **solo Claude Code**. La única configuración es `.claude/`.
