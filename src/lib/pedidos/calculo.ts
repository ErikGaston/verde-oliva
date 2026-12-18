// Cálculo del total de un pedido. Lógica pura (sin DB) para poder testearla.
// Todos los montos en centavos enteros.

export interface LineaPedido {
  cantidad: number;
  precioUnitarioCentavos: number;
}

export function subtotalLinea(linea: LineaPedido): number {
  return linea.cantidad * linea.precioUnitarioCentavos;
}

/** Suma de los subtotales de las líneas más el costo de envío (si hay). */
export function totalPedido(
  lineas: LineaPedido[],
  costoEnvioCentavos = 0,
): number {
  const subtotal = lineas.reduce((acc, linea) => acc + subtotalLinea(linea), 0);
  return subtotal + costoEnvioCentavos;
}
