import type { CartaRubro, ItemCarta } from '@/lib/db/carta';

// Un slide del idle del visor: o el QR al WhatsApp, o una página de un rubro de
// la carta (un rubro grande se parte en varias páginas numeradas).
export type SlideVisor =
  | { tipo: 'qr' }
  | {
      tipo: 'carta';
      rubro: string;
      pagina: number;
      totalPaginas: number;
      items: ItemCarta[];
    };

// Cuántos productos entran legibles en una slide (2 columnas × 6 filas) y cada
// cuántas slides de carta reaparece el QR.
export const MAX_ITEMS_POR_SLIDE = 12;
export const QR_CADA = 3;

// Arma la secuencia del carrusel idle: arranca con el QR, después cada rubro
// (partido en páginas si no entra en una slide), con el QR reapareciendo cada
// `qrCada` slides de carta para que el CTA no quede sepultado. Sin rubros (base
// vacía o caída) devuelve solo el QR, así el visor nunca queda sin nada.
export function construirSecuenciaVisor(
  rubros: CartaRubro[],
  opts: { maxItems?: number; qrCada?: number } = {},
): SlideVisor[] {
  const maxItems = Math.max(1, opts.maxItems ?? MAX_ITEMS_POR_SLIDE);
  const qrCada = Math.max(1, opts.qrCada ?? QR_CADA);

  const paginas: SlideVisor[] = [];
  for (const rubro of rubros) {
    if (rubro.items.length === 0) continue;
    const totalPaginas = Math.ceil(rubro.items.length / maxItems);
    for (let p = 0; p < totalPaginas; p++) {
      paginas.push({
        tipo: 'carta',
        rubro: rubro.nombre,
        pagina: p + 1,
        totalPaginas,
        items: rubro.items.slice(p * maxItems, (p + 1) * maxItems),
      });
    }
  }

  const secuencia: SlideVisor[] = [{ tipo: 'qr' }];
  paginas.forEach((pagina, i) => {
    secuencia.push(pagina);
    // QR cada `qrCada` páginas, pero no justo antes de volver al QR del arranque.
    if ((i + 1) % qrCada === 0 && i < paginas.length - 1) {
      secuencia.push({ tipo: 'qr' });
    }
  });
  return secuencia;
}
