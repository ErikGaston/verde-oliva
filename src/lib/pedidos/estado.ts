// Máquina de estados del pedido (núcleo de VO-10). Lógica pura. Reglas de
// docs/producto/flujos.md: el ciclo es en_preparacion → listo → entregado; se
// puede cancelar mientras no esté entregado; no se edita ni reabre un pedido ya
// entregado o cancelado. (El estado `en_camino` para envíos es ampliación VO-25,
// no entra en el modelo base.)

export type EstadoPedido =
  | 'en_preparacion'
  | 'listo'
  | 'entregado'
  | 'cancelado';

const SIGUIENTE: Record<EstadoPedido, EstadoPedido | null> = {
  en_preparacion: 'listo',
  listo: 'entregado',
  entregado: null,
  cancelado: null,
};

/** true si el pedido ya terminó su ciclo (entregado o cancelado). */
export function esEstadoFinal(estado: EstadoPedido): boolean {
  return estado === 'entregado' || estado === 'cancelado';
}

/** El estado al que avanza, o null si no avanza más. */
export function siguienteEstado(estado: EstadoPedido): EstadoPedido | null {
  return SIGUIENTE[estado];
}

/** true si se puede avanzar al siguiente estado del ciclo. */
export function puedeAvanzar(estado: EstadoPedido): boolean {
  return siguienteEstado(estado) !== null;
}

/** true si una transición directa de `de` a `a` es válida. */
export function puedeTransicionar(de: EstadoPedido, a: EstadoPedido): boolean {
  return siguienteEstado(de) === a;
}

/** Se edita el pedido mientras no esté entregado ni cancelado. */
export function puedeEditar(estado: EstadoPedido): boolean {
  return !esEstadoFinal(estado);
}

/** Se cancela mientras no esté entregado ni ya cancelado. */
export function puedeCancelar(estado: EstadoPedido): boolean {
  return !esEstadoFinal(estado);
}
