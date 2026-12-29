// Canal entre la pantalla de "tomar pedido" (emisor) y el visor al cliente de la
// 2ª pantalla de la POS (receptor), vía BroadcastChannel: mismo navegador, misma
// máquina, mismo origen. No toca la base ni el servidor (VO-34).

import { subtotalLinea } from '@/lib/pedidos/calculo';
import type { FormaPago } from '@/lib/validaciones/pedido';

/** Nombre del BroadcastChannel compartido. */
export const CANAL_MOSTRADOR = 'verde-oliva-mostrador';

/** Un ítem del pedido tal como lo ve el cliente (sin precios unitarios internos). */
export type ItemVisor = {
  nombre: string;
  cantidad: number;
  subtotalCentavos: number;
  adicionales: string[];
};

/** Datos de pago que se muestran al cliente (vuelto solo si es efectivo y alcanza). */
export type PagoVisor = {
  formaPago: FormaPago;
  pagaConCentavos: number | null;
  vueltoCentavos: number | null;
};

/** Lo que el visor renderiza en cada momento. */
export type EstadoVisor =
  | { tipo: 'idle' }
  | {
      tipo: 'armando';
      items: ItemVisor[];
      subtotalCentavos: number;
      envioCentavos: number;
      zonaNombre: string | null;
      descuentoCentavos: number;
      recargoCentavos: number;
      totalCentavos: number;
      pago: PagoVisor | null;
    }
  | { tipo: 'confirmado'; numero: number };

/** Una línea del carrito como la tiene la pantalla de tomar pedido. */
export type LineaCarrito = {
  nombre: string;
  cantidad: number;
  precioUnitarioCentavos: number;
  adicionales: { nombre: string; precioCentavos: number }[];
};

/**
 * Arma los ítems que ve el cliente a partir del carrito. Reusa `subtotalLinea`
 * (mismo cálculo que la pantalla de carga) para que el subtotal por línea coincida
 * al centavo. Pura: testeable sin navegador.
 */
export function construirItemsVisor(lineas: LineaCarrito[]): ItemVisor[] {
  return lineas.map((l) => ({
    nombre: l.nombre,
    cantidad: l.cantidad,
    subtotalCentavos: subtotalLinea({
      cantidad: l.cantidad,
      precioUnitarioCentavos: l.precioUnitarioCentavos,
      adicionales: l.adicionales,
    }),
    adicionales: l.adicionales.map((a) => a.nombre),
  }));
}

/** Igualdad estructural, para no reenviar al visor un estado idéntico al anterior. */
export function sonIgualesEstados(a: EstadoVisor, b: EstadoVisor): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Abre el canal. Devuelve null fuera del navegador (SSR, tests): los que llaman
 * tienen que contemplarlo. No corre en el import, solo al invocarse.
 */
export function abrirCanal(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  return new BroadcastChannel(CANAL_MOSTRADOR);
}
