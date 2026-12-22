# Mockups de diseño — Verde Oliva

> **Última revisión:** 2026-12-18 · Prototipos HTML autónomos (Tailwind por CDN) para **ver y tocar**
> el diseño antes de codear la app real.

## Estructura

```
mockups/
├── diseno-final/      ← el diseño que VA A SER (todas las pantallas del sistema)
│   ├── index.html         mapa: abrí este para navegar todas las pantallas
│   ├── publica*.html      cara pública (mobile)
│   └── admin*.html        panel admin (POS táctil 1366×768)
├── exploracion/       ← las 5 direcciones visuales que se probaron y NO se usan
│   └── mock1-5 *.html
└── capturas/          ← imágenes (.png/.jpg) para compartir, sin abrir nada
    ├── pantallas/         renders de cada pantalla del diseño final
    ├── publica/           comparación tipográfica A vs B (cómo se eligió)
    ├── direcciones/       renders de las 5 direcciones de exploracion/
    └── referencias-grosos/ tour visual de Shake Shack, Ottolenghi, Dishoom
```

**Para verlo rápido:** abrí `diseno-final/index.html` (doble clic) y navegá. Para compartir sin abrir
nada, mandá las imágenes de `capturas/pantallas/`.

## Diseño final (`diseno-final/`)

Identidad elegida (18/12/2026): **Bricolage Grotesque + Space Grotesk, acento oliva (verde)**. Son
**14 pantallas**:

**Cara pública** (mobile-first, el cliente, sin login):

| Archivo | # | Pantalla |
|---|---|---|
| `publica-landing.html` | P1 | Landing: presentación + cómo pedir |
| `publica.html` | P2 | Menú / catálogo + agregar al pedido |
| `publica-carrito.html` | P3 | Carrito: revisar el pedido |
| `publica-checkout.html` | P4 | Checkout: datos + entrega → WhatsApp |

**Panel admin** (POS táctil 1366×768, el operador, con login):

| Archivo | # | Pantalla |
|---|---|---|
| `admin-login.html` | A1 | Login |
| `admin-home.html` | A2 | Inicio (accesos + pedidos del día) |
| `admin.html` | A3 | Tomar pedido |
| `admin-pedidos.html` | A4 | Pedidos (listado + filtros) |
| `admin-pedido-detalle.html` | A5 | Detalle / editar pedido |
| `admin-productos.html` | A6 | Productos (ABMC) |
| `admin-producto-form.html` | A7 | Alta / editar producto |
| `admin-aumento-rubro.html` | A8 | Aumento de precio por rubro |
| `admin-zonas.html` | A9 | Zonas de envío (ABM) |
| `admin-reporte.html` | A10 | Reporte de ventas por fecha |

El inventario sale del MVP (`docs/producto/alcance-mvp.md`, `funcionalidades.md`, `flujos.md`), no se
inventó ninguna pantalla.

## Exploración (`exploracion/`) — descartado

Las 5 direcciones visuales que se probaron sobre el menú para encontrar una identidad no-IA. **No se
usan**; quedan como registro de por qué se llegó a Bricolage. Renders en `capturas/direcciones/`.

| Archivo | Dirección | Tipografía |
|---|---|---|
| `mock1-bodegon.html` | Bodegón porteño | DM Serif Display + Bitter |
| `mock2-pizarra.html` | Pizarra de parrilla | Caveat + Oswald |
| `mock3-editorial.html` | Editorial oliva | Fraunces + Space Grotesk |
| `mock4-brasa.html` | Brasa nocturna | Anton + Barlow |
| `mock5-brutalista.html` | Brutalista | Archivo Black + Space Grotesk |

## Cómo se eligió la tipografía (18/12/2026)

Sobre el layout del menú se probaron dos sistemas no-IA (se descartó Inter). Renders en
`capturas/publica/`:

| Opción | Tipografía + acento | Resultado |
|---|---|---|
| A | Fraunces (serif) + Hanken Grotesk, acento terracota | Más cálida/artesanal. Descartada. |
| **B ✓** | **Bricolage Grotesque + Space Grotesk, acento oliva** | **Elegida por Erik.** Es la de todo el diseño final. |

## Importante

- Son **maquetas estáticas**: no suman al carrito de verdad, no mandan WhatsApp, no guardan nada.
- Los **precios y productos son de ejemplo**, no los reales del local.
- Al construir en la app real (Next.js), la tipografía y el acento oliva van a **tokens
  centralizados** (sin hex sueltos); de ahí sale todo.
