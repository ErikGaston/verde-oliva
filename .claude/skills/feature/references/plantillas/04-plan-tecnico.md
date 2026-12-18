# 04 — Plan técnico

**Última revisión:** AAAA-MM-DD · **Autor:** tech-lead

## Resumen de la solución
<5-10 líneas. Diagrama mermaid si hay flujo entre páginas / API / base.>

## Datos
- **Cambios de schema**: tabla, columna, tipo, default, índice, constraint.
- **Migración**: Drizzle (borrador, no se ejecuta en producción).
- **Datos existentes**: ¿hace falta backfill?

## API y servidor
| Ruta / Server Action | Método | Cara (pública/admin) | Auth | Input (validación) | Output | Errores |
|---|---|---|---|---|---|---|

## Frontend
| Archivo | Server/Client | Qué hace | Nuevo / modificado |
|---|---|---|---|

## Seguridad
<Cómo se protege cada endpoint admin (sesión en el servidor). Cómo se valida el input público. Nada
de secretos al cliente.>

## Tareas
| # | Tarea | Archivos | Estimación | Depende de |
|---|---|---|---|---|

**Total estimado:** X h.

## Plan de pruebas
- **Unitarias**:
- **Manuales** (por criterio de aceptación):
- **Edge cases**:

## Riesgos técnicos y rollback
