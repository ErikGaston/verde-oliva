// Cálculo del vuelto para un pago en efectivo. Lógica pura (sin DB), montos en
// centavos enteros. Núcleo de VO-24 (forma de pago + vuelto); la forma de pago y
// su pantalla se definen en el /feature correspondiente.

/** true si lo que paga el cliente alcanza para cubrir el total. */
export function pagoSuficiente(
  totalCentavos: number,
  pagaConCentavos: number,
): boolean {
  return pagaConCentavos >= totalCentavos;
}

/**
 * Vuelto a devolver (centavos). Si el pago no alcanza, devuelve 0 (no un número
 * negativo): la UI debe avisar con `pagoSuficiente` antes de cobrar.
 */
export function calcularVuelto(
  totalCentavos: number,
  pagaConCentavos: number,
): number {
  const vuelto = pagaConCentavos - totalCentavos;
  return vuelto > 0 ? vuelto : 0;
}
