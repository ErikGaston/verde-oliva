# Benchmark — Verde Oliva

Relevamiento de **cómo resuelven los demás** las partes de Verde Oliva antes de diseñarlas, siguiendo
la skill `.claude/skills/benchmark`. No es análisis de competencia para vender: Verde Oliva es una
herramienta interna de un local. El objetivo es **no reinventar mal** lo que las buenas apps ya
resolvieron y copiar el piso que el cliente ya espera.

> **Última revisión:** 2026-12-21

## Qué hay acá

| Documento | Qué cubre |
|---|---|
| [Sistemas de pedido (público + admin)](2026-12-17-sistemas-de-pedido.md) | Relevamiento sobre sistemas completos y conocidos (PedidosYa, Fudo, Uber Eats, KDS) para la cara pública del pedido y la cola de pedidos del admin. Con patrones y recomendaciones para Verde Oliva. |
| [Revisión por módulos](2026-12-21-revision-por-modulos.md) | Segunda pasada, módulo por módulo sobre los 11 módulos (incluye configuración/horarios, adicionales, reportes y el fichaje de empleados). Referentes: Pedix, Toast, Wix, control horario, Humand. Termina con las **decisiones pendientes** de Erik (D1…D9). |
| [Mockups de diseño](mockups/) | 5 direcciones visuales distintas (anti-IA) del menú público + prototipos funcionales de la pública y el admin. Borradores para ver y tocar en la POS; no es diseño decidido. |

## Reglas de esta carpeta

- **Nada inventado**: cada dato de una referencia con **fuente (URL) y fecha de consulta**. Si no se
  pudo verificar: "no verificado".
- Las referencias son de **producto/UX**, no de precio. Si una vence o cambia, se re-mira.
- Lo que acá se **recomienda** no es decisión tomada: la decisión la fija el PRD / Erik y vive en
  `docs/producto/` y `docs/tecnico/`. Este doc alimenta esas decisiones, no las reemplaza.
