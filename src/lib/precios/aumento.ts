// Aumento de precio por rubro (núcleo de VO-6). Lógica pura, montos en centavos
// enteros. Soporta los dos modos (monto fijo o porcentaje); qué modo expone la
// pantalla se define en el /feature de VO-6. El resultado debe seguir pasando la
// validación de producto (precio > 0): este cálculo no clampa ni valida.

export type Aumento =
  | { tipo: 'monto'; montoCentavos: number }
  | { tipo: 'porcentaje'; porcentaje: number };

/** Nuevo precio (centavos) tras aplicar el aumento. Porcentaje redondea al centavo. */
export function aplicarAumento(precioCentavos: number, aumento: Aumento): number {
  if (aumento.tipo === 'monto') {
    return precioCentavos + aumento.montoCentavos;
  }
  return Math.round(precioCentavos * (1 + aumento.porcentaje / 100));
}
