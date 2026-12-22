import type { EstadoPedido } from '../pedidos/estado';

// Reporte de ventas (núcleo de VO-12). Lógica pura, montos en centavos. Un pedido
// cancelado NO cuenta para el total ni para la cantidad vendida (ver
// docs/producto/flujos.md: cancelar no descuadra el reporte).

export interface PedidoVenta {
  totalCentavos: number;
  estado: EstadoPedido;
}

function cuenta(p: PedidoVenta): boolean {
  return p.estado !== 'cancelado';
}

/** Total vendido (centavos): suma los pedidos no cancelados. */
export function totalVendido(pedidos: PedidoVenta[]): number {
  return pedidos.filter(cuenta).reduce((acc, p) => acc + p.totalCentavos, 0);
}

/** Cantidad de pedidos que cuentan para la venta (no cancelados). */
export function cantidadVendidos(pedidos: PedidoVenta[]): number {
  return pedidos.filter(cuenta).length;
}

/** Ticket promedio (centavos) de los pedidos no cancelados; 0 si no hay ninguno. */
export function ticketPromedio(pedidos: PedidoVenta[]): number {
  const cantidad = cantidadVendidos(pedidos);
  if (cantidad === 0) return 0;
  return Math.round(totalVendido(pedidos) / cantidad);
}
