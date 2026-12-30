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
  /** Aclaración del cliente para este ítem (VO-36): "sin cebolla", "bien cocida". */
  nota?: string;
}

export type ProductoCarrito = Omit<
  ItemCarrito,
  'cantidad' | 'adicionales' | 'nota'
>;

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

/** Aclaración del cliente para un ítem (VO-36). Vacía o en blanco la saca. */
export function cambiarNota(
  carrito: ItemCarrito[],
  productoId: number,
  nota: string,
): ItemCarrito[] {
  const limpia = nota.trim();
  return carrito.map((i) =>
    i.productoId === productoId
      ? { ...i, nota: limpia.length > 0 ? limpia : undefined }
      : i,
  );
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

// --- Repetir último pedido (VO-38) --------------------------------------------
// Se guarda en el navegador (localStorage), no en la base. Se persisten solo IDs
// y cantidades; al volver, el carrito se RECONSTRUYE contra el menú actual, así
// los precios son los de hoy y se descartan productos/adicionales que ya no están.

/** Ítem tal como se guarda para repetir: sin precio (se relee del menú). */
export interface ItemGuardado {
  productoId: number;
  cantidad: number;
  adicionalIds: number[];
  nota?: string;
}

export function serializarCarrito(carrito: ItemCarrito[]): ItemGuardado[] {
  return carrito.map((i) => ({
    productoId: i.productoId,
    cantidad: i.cantidad,
    adicionalIds: i.adicionales.map((a) => a.id),
    ...(i.nota ? { nota: i.nota } : {}),
  }));
}

/**
 * Rearma el carrito desde lo guardado, usando los productos y adicionales
 * actuales: toma el precio y el nombre de hoy, y descarta lo que ya no existe
 * (producto o adicional dado de baja). Si no queda ningún ítem, devuelve [].
 */
export function reconstruirCarrito(
  guardado: ItemGuardado[],
  productos: { id: number; nombre: string; precioCentavos: number }[],
  adicionales: AdicionalCarrito[],
): ItemCarrito[] {
  const prodPorId = new Map(productos.map((p) => [p.id, p]));
  const adPorId = new Map(adicionales.map((a) => [a.id, a]));
  const items: ItemCarrito[] = [];
  for (const g of guardado) {
    const p = prodPorId.get(g.productoId);
    if (!p) continue;
    const cantidad = Math.max(1, Math.floor(g.cantidad));
    const ads = g.adicionalIds
      .map((id) => adPorId.get(id))
      .filter((a): a is AdicionalCarrito => a !== undefined);
    items.push({
      productoId: p.id,
      nombre: p.nombre,
      precioUnitarioCentavos: p.precioCentavos,
      cantidad,
      adicionales: ads,
      ...(g.nota ? { nota: g.nota } : {}),
    });
  }
  return items;
}
