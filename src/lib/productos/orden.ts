import { type Direccion, reordenar } from '@/lib/rubros/rubros';

// Orden de los productos DENTRO de su rubro (VO-21 follow-up): la columna
// `productos.posicion` define en qué orden salen en la carta. Lógica pura,
// se testea sola. Reusa `reordenar` de rubros (es genérica sobre {id,posicion,nombre}).

export type { Direccion };

// Ordena por `posicion` y, a igualdad, por nombre.
export function productosPorPosicion<T extends { posicion: number; nombre: string }>(
  lista: readonly T[],
): T[] {
  return [...lista].sort(
    (a, b) => a.posicion - b.posicion || a.nombre.localeCompare(b.nombre, 'es'),
  );
}

// Mueve un producto un lugar arriba/abajo DENTRO de su rubro (no cruza rubros) y
// renumera las posiciones de ese rubro. Los productos de otros rubros quedan
// intactos. Devuelve la lista completa.
export function reordenarProducto<
  T extends { id: number; nombre: string; posicion: number; rubroId: number | null },
>(productos: readonly T[], id: number, direccion: Direccion): T[] {
  const prod = productos.find((p) => p.id === id);
  if (!prod) return [...productos];

  const delRubro = productosPorPosicion(productos.filter((p) => p.rubroId === prod.rubroId));
  const reordenados = reordenar(delRubro, id, direccion);
  const nuevaPosicion = new Map(reordenados.map((p) => [p.id, p.posicion]));

  return productos.map((p) =>
    nuevaPosicion.has(p.id) ? { ...p, posicion: nuevaPosicion.get(p.id)! } : p,
  );
}
