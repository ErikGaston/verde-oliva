import type { LineaPedidoInput } from '../validaciones/pedido';
import { subtotalLinea, totalPedido, type AjustePedido } from './calculo';

// Arma el pedido para persistir (VO-8): calcula el subtotal de cada línea y el
// total EN EL SERVIDOR. Nunca se confía en un total que venga del cliente. Los
// detalles son snapshot (nombre y precio al momento de la venta).

export interface DetallePedido {
  nombreProducto: string;
  cantidad: number;
  precioUnitarioCentavos: number;
  subtotalCentavos: number;
}

export interface PedidoArmado {
  detalles: DetallePedido[];
  subtotalCentavos: number;
  costoEnvioCentavos: number;
  descuentoCentavos: number;
  recargoCentavos: number;
  totalCentavos: number;
}

export function armarPedido(
  lineas: LineaPedidoInput[],
  costoEnvioCentavos = 0,
  ajuste: AjustePedido = {},
): PedidoArmado {
  const detalles: DetallePedido[] = lineas.map((l) => ({
    nombreProducto: l.nombreProducto,
    cantidad: l.cantidad,
    precioUnitarioCentavos: l.precioUnitarioCentavos,
    subtotalCentavos: subtotalLinea(l),
  }));
  const subtotalCentavos = detalles.reduce((a, d) => a + d.subtotalCentavos, 0);
  const descuentoCentavos = ajuste.descuentoCentavos ?? 0;
  const recargoCentavos = ajuste.recargoCentavos ?? 0;
  return {
    detalles,
    subtotalCentavos,
    costoEnvioCentavos,
    descuentoCentavos,
    recargoCentavos,
    totalCentavos: totalPedido(lineas, costoEnvioCentavos, ajuste),
  };
}
