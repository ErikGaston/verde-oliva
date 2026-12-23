# 018 — Libreta de clientes · Desarrollo (VO-26)

> **Última revisión:** 2026-12-23 · Sesión `[5b6865]`

## Qué se hizo

### Dominio puro (`src/lib/clientes`)
| Archivo | Cambio |
|---|---|
| `libreta.ts` | `normalizarTelefono` (solo dígitos), `armarLibreta(pedidos)` (agrupa por teléfono, toma nombre/dirección del pedido más reciente, ignora los sin teléfono o sin nombre, ordena por visto reciente) y `buscarClientePorTelefono` (match exacto normalizado). Tipos `PedidoCliente` / `ClienteLibreta`. **Nuevo, sin dependencias.** |
| `libreta.test.ts` | 5 casos: normalizar, armar (más reciente manda + contar pedidos), orden, buscar por formato distinto, sin match/vacío → null. |

### UI (`pedidos/nuevo`)
| Archivo | Cambio |
|---|---|
| `_components/tomar-pedido.tsx` | Inputs de cliente ahora **controlados** (nombre/teléfono/dirección). Nueva prop `libreta`. Al tipear el teléfono (`cambiarTelefono`): si reconoce un cliente y el campo está vacío, autocompleta; **no pisa** lo que el operador ya escribió. Nota verde "Cliente conocido (N pedidos)" cuando se muestran sus datos; chip "Usar sus datos" cuando hay match pero el operador cargó algo distinto. **No se tocó nada del carrito/adicionales de VO-27.** |
| `_libreta-muestra.ts` | `LIBRETA_MUESTRA` derivada con `armarLibreta` de un set chico propio (no se acopla al `_datos-muestra` de pedidos). |
| `nuevo/page.tsx`, `[id]/editar/page.tsx` | Pasan la prop `libreta`. |

**Decisión:** la libreta NO es tabla ni toca `schema.ts` — se deriva de pedidos pasados. Acordado con
la sesión de VO-27 (para no cruzarse en `schema.ts`) y con la de docs (que documentó ambos enfoques:
el MVP deriva; una libreta *editable* ya pediría tabla, en otro ticket).

## Coordinación multi-sesión
- `tomar-pedido.tsx` lo estaba editando VO-27 (adicionales). **Hold hasta su "commiteado, releé"**;
  recién ahí se editó, releyendo el archivo ya actualizado. VO-27 tocó el carrito (ItemCarrito,
  adicionales, map con return explícito); VO-26 solo los inputs de cliente. Sin colisión.
- Carpeta renumerada de 017 a **018** porque ya había un `017-landing-desktop` en el remoto.

## QA (inline, 2026-12-23)
- `npx tsc --noEmit` → **0**. `npm run lint` → **0**. `npm run build` → **0** (`/admin/pedidos/nuevo` ƒ).
- Suite **completa** → **111/111** (+5 de `libreta`).
- **Verificado en Chrome** (ruta descartable, ya borrada): teléfono conocido con campos vacíos →
  autocompleta nombre y, en envío, dirección (gana la más reciente: "Bv. Los Granados 1180" sobre la
  vieja) + nota verde; nombre distinto cargado → chip "Usar sus datos" sin pisar; botón del chip →
  restaura los datos guardados y vuelve la nota.

## No está terminado
- Persistir (VO-1): con la base real, la libreta sale de una consulta de clientes distintos por
  teléfono. Autocompletar ya queda listo; solo cambia la fuente de datos.

## Gate 2 — (pendiente de aprobación de Erik)
