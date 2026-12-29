import { subtotalLinea, totalPedido } from './pedidos/calculo';

// Carrito de la cara pública. Vive en el cliente (no se persiste en la base).
// Operaciones puras e inmutables: devuelven un carrito nuevo, no mutan el que
// reciben. La UI React las usa sobre su estado.

// Adicional sumado a un ítem (VO-27). Igual que en el admin, va por línea: aplica a
// todas las unidades de ese producto.
export interface AdicionalCarrito {
  id: number;
  nombre: string;
  precioCentavos: number;
}

export interface ItemCarrito {
  productoId: number;
  nombre: string;
  precioUnitarioCentavos: number;
  cantidad: number;
  adicionales: AdicionalCarrito[];
}

export type ProductoCarrito = Omit<ItemCarrito, 'cantidad' | 'adicionales'>;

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
  return [...carrito, { ...producto, cantidad, adicionales: [] }];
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

/** Suma el adicional al ítem o, si ya lo tenía, lo saca. */
export function alternarAdicional(
  carrito: ItemCarrito[],
  productoId: number,
  adicional: AdicionalCarrito,
): ItemCarrito[] {
  return carrito.map((i) => {
    if (i.productoId !== productoId) return i;
    const yaEsta = i.adicionales.some((a) => a.id === adicional.id);
    return {
      ...i,
      adicionales: yaEsta
        ? i.adicionales.filter((a) => a.id !== adicional.id)
        : [...i.adicionales, adicional],
    };
  });
}

/** Total de un ítem: cantidad × (precio + sus adicionales). */
export function subtotalItemCentavos(item: ItemCarrito): number {
  return subtotalLinea(item);
}

export function totalCarritoCentavos(
  carrito: ItemCarrito[],
  costoEnvioCentavos = 0,
): number {
  return totalPedido(carrito, costoEnvioCentavos);
}
