// Máquina de estados del pedido (núcleo de VO-10, ampliada en VO-25). Lógica
// pura. Reglas de docs/producto/flujos.md: el ciclo es
// en_preparacion → listo → [en_camino] → entregado. `en_camino` es un paso
// OPCIONAL solo para envíos; el que retira lo saltea (listo → entregado). Se
// cancela mientras no esté entregado; no se edita ni reabre uno final.

export type EstadoPedido =
  | 'en_preparacion'
  | 'listo'
  | 'en_camino'
  | 'entregado'
  | 'cancelado';

/** true si el pedido ya terminó su ciclo (entregado o cancelado). */
export function esEstadoFinal(estado: EstadoPedido): boolean {
  return estado === 'entregado' || estado === 'cancelado';
}

/**
 * El estado al que avanza, o null si no avanza más. En "listo" la bifurcación
 * depende del tipo de entrega: `esEnvio` → `en_camino`; retira → `entregado`
 * (saltea en_camino). `esEnvio` es opcional (default retira) para retrocompat
 * con los llamadores del ciclo lineal (VO-10).
 */
export function siguienteEstado(
  estado: EstadoPedido,
  esEnvio = false,
): EstadoPedido | null {
  switch (estado) {
    case 'en_preparacion':
      return 'listo';
    case 'listo':
      return esEnvio ? 'en_camino' : 'entregado';
    case 'en_camino':
      return 'entregado';
    default:
      return null; // entregado, cancelado
  }
}

/** true si se puede avanzar al siguiente estado del ciclo. */
export function puedeAvanzar(estado: EstadoPedido, esEnvio = false): boolean {
  return siguienteEstado(estado, esEnvio) !== null;
}

/** true si una transición directa de `de` a `a` es válida. */
export function puedeTransicionar(
  de: EstadoPedido,
  a: EstadoPedido,
  esEnvio = false,
): boolean {
  return siguienteEstado(de, esEnvio) === a;
}

/** Se edita el pedido mientras no esté entregado ni cancelado. */
export function puedeEditar(estado: EstadoPedido): boolean {
  return !esEstadoFinal(estado);
}

/** Se cancela mientras no esté entregado ni ya cancelado. */
export function puedeCancelar(estado: EstadoPedido): boolean {
  return !esEstadoFinal(estado);
}
