// Cálculo del total de un pedido. Lógica pura (sin DB) para poder testearla.
// Todos los montos en centavos enteros.

// Adicional tildado sobre una línea (VO-27): suma su precio a CADA unidad del
// ítem (2 lomos con cheddar = 2× cheddar). Para el total solo importa el precio;
// el nombre viaja como snapshot en el detalle (ver armado.ts).
export interface AdicionalLinea {
  precioCentavos: number;
}

export interface LineaPedido {
  cantidad: number;
  precioUnitarioCentavos: number;
  adicionales?: AdicionalLinea[];
}

// Precio de una unidad del ítem con los adicionales tildados incluidos.
export function precioUnitarioConAdicionales(linea: LineaPedido): number {
  const extra = (linea.adicionales ?? []).reduce(
    (acc, a) => acc + a.precioCentavos,
    0,
  );
  return linea.precioUnitarioCentavos + extra;
}

export function subtotalLinea(linea: LineaPedido): number {
  return linea.cantidad * precioUnitarioConAdicionales(linea);
}

// Ajuste manual al total (VO-24), que solo aplica el admin: un descuento resta y
// un recargo suma. Ambos en centavos no negativos; por default no hay ajuste.
export interface AjustePedido {
  descuentoCentavos?: number;
  recargoCentavos?: number;
}

/**
 * Total del pedido: subtotal de las líneas + envío − descuento + recargo.
 * `costoEnvioCentavos` y `ajuste` son opcionales (retrocompat con VO-8/VO-9/VO-10).
 * Nunca devuelve negativo: si el descuento supera todo, el total es 0.
 */
export function totalPedido(
  lineas: LineaPedido[],
  costoEnvioCentavos = 0,
  ajuste: AjustePedido = {},
): number {
  const subtotal = lineas.reduce((acc, linea) => acc + subtotalLinea(linea), 0);
  const descuento = ajuste.descuentoCentavos ?? 0;
  const recargo = ajuste.recargoCentavos ?? 0;
  const total = subtotal + costoEnvioCentavos - descuento + recargo;
  return total > 0 ? total : 0;
}
