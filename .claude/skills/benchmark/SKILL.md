---
name: benchmark
description: Revisar cómo resuelven los demás antes de construir o rediseñar una parte de Verde Oliva — sobre todo la cara pública (menú/catálogo, armado del pedido, checkout sin pago online, seguimiento) y el admin (carga de productos, gestión de pedidos, reportes). Usar con /benchmark o cuando Erik pregunta "cómo lo hacen otros", "mirá apps de pedidos", "qué conviene para el menú / el flujo de pedido", o antes de diseñar una pantalla nueva de cara al cliente. Es la versión profunda de la fase 1 (Referencias) de /feature. NO es análisis de competencia para vender: Verde Oliva es una herramienta interna de un local, no un producto a comercializar.
---

# Benchmark — cómo lo resuelven los demás

Verde Oliva es interno de **un local**. Este benchmark no busca "ganarle a un competidor": busca
**no reinventar mal** lo que las buenas apps de pedidos ya resolvieron, y copiar el piso que el cliente
ya espera. La decisión final es siempre del PRD y de Erik.

## Cuándo corre

- Antes de diseñar/rediseñar una pantalla de **cara al cliente**: menú, ficha de producto, armado del
  pedido, confirmación, seguimiento.
- Antes de decidir un flujo del **admin** que tenga un estándar claro (gestión de pedidos entrantes,
  carga rápida de productos, reportes de ventas).
- Dentro de `/feature`, es la fase 1 (Referencias) hecha a fondo.

No corre para cosas sin estándar externo o puramente internas triviales: ahí es perder tiempo.

## Dónde mirar (referencias relevantes, Argentina)

| Tipo | Ejemplos | Qué observar |
|---|---|---|
| Apps de delivery/pedido | PedidosYa, Rappi, MercadoPago Delivery | Menú, categorías, armado del carrito, aclaraciones del ítem, checkout |
| Tiendas de locales propios | Sitios/WhatsApp de rotiserías y pizzerías que toman pedido web | Cómo piden sin pago online, cómo confirman, datos que piden |
| Pedido por WhatsApp/catálogo | Catálogos de WhatsApp Business, linktrees de comida | Lo mínimo que funciona; qué falta |
| Admin/POS gastronómico | Fudo, Bistrosoft, etc. (lo público de su producto) | Pantalla de pedidos entrantes, estados, carga de productos |

Estas son referencias de **producto/UX**, no de precio. Si una referencia vence o cambia, se re-mira.

## Método

1. **Pregunta de investigación**: qué hay que saber para decidir cómo construirlo. Una sola, concreta.
2. **Relevar 3-6 referencias reales**, con **URL y fecha de consulta**. Para apps, se puede usar
   **Claude in Chrome** para recorrer el flujo real y sacar capturas (Erik prefiere que las pruebas en
   Chrome las haga Claude; a él solo se le pide si hace falta login o el celular).
3. **Describir el flujo concreto** de las 2-3 mejores, paso a paso.
4. **Extraer patrones**:
   - **Piso**: lo que todas hacen y el cliente ya espera (si no lo tenemos, molesta).
   - **Diferencia**: lo que hacen bien solo las mejores.
   - **Oportunidad**: lo que casi nadie resuelve bien para una rotisería chica.
5. **Qué evitar**: fricciones y antipatrones reales (pedir datos de más, checkout eterno, menú sin
   fotos/precios claros).
6. **Recomendación para Verde Oliva** en 5-8 líneas. La decisión la toma el PRD/Erik.

## Reglas

- **Nada inventado**: cada dato de una referencia con **fuente (URL) y fecha**. Si no se pudo
  verificar: "no verificado". (`.claude/rules/01-fuentes-y-documentacion.md`.)
- No se copia una pantalla tal cual: se adapta al dominio (rotisería, español rioplatense, mobile,
  sin pago online) y al criterio de `ui-ux` (sin clichés de IA).
- No se mandan datos de Erik ni del local a ningún servicio al investigar.

## Entregable

- Dentro de `/feature`: `01-mercado.md` de la carpeta de la feature
  (plantilla `.claude/skills/feature/references/plantillas/01-mercado.md`).
- Standalone: un doc de referencias en `docs/` (lo coordina la sesión de `docs/`), con su "Última
  revisión" y las fuentes.
