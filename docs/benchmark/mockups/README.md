# Mockups de diseño — Verde Oliva

> **Última revisión:** 2026-12-17 · Borradores de exploración visual. **No es diseño decidido.**

Prototipos HTML autónomos (Tailwind por CDN) para **ver y tocar** el diseño antes de codear la app
real. Se abren con doble clic en cualquier navegador — **ideal probarlos en la POS del local** para
sentir el tamaño de los botones con el dedo.

## Cómo abrirlos

Doble clic en el `.html`, o arrastrarlo al navegador. No necesitan servidor ni internet (salvo para
bajar las tipografías de Google Fonts la primera vez).

## Las 5 direcciones (menú público = pantalla que define la identidad)

Cada una tiene **su propia tipografía, paleta y vocabulario** — ninguna usa Inter ni el look genérico
de IA (ver por qué en [el benchmark](../2026-12-17-sistemas-de-pedido.md) y las fuentes anti-IA).

| Archivo | Dirección | Personalidad | Tipografía |
|---|---|---|---|
| `mock1-bodegon.html` | **Bodegón porteño** | Carta de almacén criollo, cálido, apetitoso | DM Serif Display + Bitter |
| `mock2-pizarra.html` | **Pizarra de parrilla** | Pizarrón oscuro con marco de madera, tiza | Caveat + Oswald |
| `mock3-editorial.html` | **Editorial oliva** | Minimal premium, mucho aire | Fraunces + Space Grotesk |
| `mock4-brasa.html` | **Brasa nocturna** | Oscuro con brasa naranja, letra condensada | Anton + Barlow |
| `mock5-brutalista.html` | **Brutalista** | Bloques, bordes gruesos, lima ácido (anti-IA) | Archivo Black + Space Grotesk |

## Prototipos funcionales (layout, no identidad)

| Archivo | Qué es |
|---|---|
| `publica.html` | Cara pública con carrito y barra de WhatsApp (dirección "oliva sobria", primer intento). |
| `admin.html` | Admin "Tomar pedido" a 1366×768 táctil (rubros, grilla, pedido en curso, cerrar e imprimir). |

## Capturas

En [`capturas/`](capturas/): `referencias-grosos/` (el tour visual en vivo de Shake Shack, Ottolenghi
y Dishoom, con el resumen **qué robo / qué no**) y `direcciones/` (los 5 mockups renderizados).

## Importante

- Son **maquetas estáticas**: no suman al carrito de verdad, no mandan WhatsApp, no guardan nada.
- Los **precios y productos son de ejemplo**, no los reales del local.
- Cuando se elija una dirección, se desarrolla completa (estados, fotos, bajada al admin) y recién
  ahí se construye en la app real (Next.js + Tailwind con tokens centralizados).
