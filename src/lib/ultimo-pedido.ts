import type { ItemGuardado } from './carrito';

// Último pedido del cliente, guardado SOLO en el navegador (localStorage) para
// ofrecer "repetir" (VO-38). No se persiste en la base ni sale de la máquina del
// cliente. Se guardan IDs y cantidades, no precios ni datos personales (nombre,
// teléfono y dirección no entran acá).

const CLAVE = 'vo-ultimo-pedido';

export interface CarritoGuardado {
  items: ItemGuardado[];
  entrega: 'envio' | 'retira';
  zonaId: number | null;
}

export function guardarUltimoPedido(data: CarritoGuardado): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(data));
  } catch {
    // localStorage lleno o deshabilitado: repetir es un extra, no rompe el pedido.
  }
}

/**
 * Lee el string crudo de localStorage, sin parsear. Devuelve el mismo valor
 * mientras no cambie, así sirve de snapshot estable para `useSyncExternalStore`
 * (que exige que el getSnapshot no cree un objeto nuevo en cada llamada).
 */
export function leerUltimoPedidoCrudo(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(CLAVE);
  } catch {
    return null;
  }
}

/** Parsea y valida la forma del string guardado. Si no cuadra, devuelve null. */
export function parsearCarritoGuardado(crudo: string | null): CarritoGuardado | null {
  if (!crudo) return null;
  try {
    const dato: unknown = JSON.parse(crudo);
    return esCarritoGuardado(dato) ? dato : null;
  } catch {
    return null;
  }
}

export function borrarUltimoPedido(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CLAVE);
  } catch {
    // ignorar
  }
}

// Validación mínima de forma: lo guardado es dato del propio navegador, pero
// pudo quedar de una versión vieja. Si no cuadra, se trata como si no hubiera.
function esCarritoGuardado(d: unknown): d is CarritoGuardado {
  if (typeof d !== 'object' || d === null) return false;
  const o = d as Record<string, unknown>;
  if (o.entrega !== 'envio' && o.entrega !== 'retira') return false;
  if (o.zonaId !== null && typeof o.zonaId !== 'number') return false;
  if (!Array.isArray(o.items)) return false;
  return o.items.every((i) => {
    if (typeof i !== 'object' || i === null) return false;
    const it = i as Record<string, unknown>;
    return (
      typeof it.productoId === 'number' &&
      typeof it.cantidad === 'number' &&
      Array.isArray(it.adicionalIds) &&
      it.adicionalIds.every((x) => typeof x === 'number') &&
      (it.nota === undefined || typeof it.nota === 'string')
    );
  });
}
