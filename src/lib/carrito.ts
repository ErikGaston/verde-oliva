import { totalPedido } from './pedidos/calculo';

// Carrito de la cara pública. Vive en el cliente (no se persiste en la base).
// Operaciones puras e inmutables: devuelven un carrito nuevo, no mutan el que
// reciben. La UI React las usa sobre su estado.

export interface ItemCarrito {
  productoId: number;
  nombre: string;
  precioUnitarioCentavos: number;
  cantidad: number;
}

export type ProductoCarrito = Omit<ItemCarrito, 'cantidad'>;

export function agregarItem(
  carrito: ItemCarrito[],
  producto: ProductoCarrito,
  cantidad = 1,
): ItemCarrito[] {
  const existe = carrito.some((i) => i.productoId === producto.productoId);
  if (existe) {
    return carrito.map((i) =>
      i.productoId === producto.productoId
        ? { ...i, cantidad: i.cantidad + cantidad }
        : i,
    );
  }
  return [...carrito, { ...producto, cantidad }];
}

export function cambiarCantidad(
  carrito: ItemCarrito[],
  productoId: number,
  cantidad: number,
): ItemCarrito[] {
  if (cantidad <= 0) return quitarItem(carrito, productoId);
  return carrito.map((i) =>
    i.productoId === productoId ? { ...i, cantidad } : i,
  );
}

export function quitarItem(
  carrito: ItemCarrito[],
  productoId: number,
): ItemCarrito[] {
  return carrito.filter((i) => i.productoId !== productoId);
}

export function totalCarritoCentavos(
  carrito: ItemCarrito[],
  costoEnvioCentavos = 0,
): number {
  return totalPedido(
    carrito.map((i) => ({
      cantidad: i.cantidad,
      precioUnitarioCentavos: i.precioUnitarioCentavos,
    })),
    costoEnvioCentavos,
  );
}
