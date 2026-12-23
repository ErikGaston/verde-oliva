// Aviso sonoro de pedidos nuevos (VO-32). Lógica pura: dado el conjunto de ids
// de la cola antes y ahora, dice si entró al menos un pedido nuevo (un id que no
// estaba). Se usa un id y no el total porque la cantidad puede quedar igual si
// entra uno y se entrega otro en el mismo refresco.

export function hayPedidoNuevo(
  idsAnteriores: readonly number[],
  idsActuales: readonly number[],
): boolean {
  const antes = new Set(idsAnteriores);
  return idsActuales.some((id) => !antes.has(id));
}
