import { asc, eq, isNull, max } from 'drizzle-orm';
import { db } from '.';
import { detallesPedido, productos } from './schema';
import type { ProductoInput } from '@/lib/validaciones/producto';
import { aplicarAumento, type Aumento } from '@/lib/precios/aumento';
import { type Direccion, reordenarProducto } from '@/lib/productos/orden';

// Capa de acceso a `productos`. Las rutas y acciones pasan por acá, no arman
// queries sueltas (regla de la skill `datos-drizzle`). Es el patrón que copian
// los demás tickets al conectar su persistencia.

// Vista de producto para el admin: el subconjunto del schema que usa la UI (sin
// timestamps).
export type ProductoAdmin = Pick<
  typeof productos.$inferSelect,
  'id' | 'nombre' | 'descripcion' | 'rubroId' | 'posicion' | 'precioCentavos' | 'disponible'
>;

const COLUMNAS = {
  id: productos.id,
  nombre: productos.nombre,
  descripcion: productos.descripcion,
  rubroId: productos.rubroId,
  posicion: productos.posicion,
  precioCentavos: productos.precioCentavos,
  disponible: productos.disponible,
};

// Todos los productos, disponibles o no: el admin los ve todos. Orden por rubro,
// después por `posicion` dentro del rubro, después por id (estable).
export async function listarProductos(): Promise<ProductoAdmin[]> {
  return db
    .select(COLUMNAS)
    .from(productos)
    .orderBy(asc(productos.rubroId), asc(productos.posicion), asc(productos.id));
}

export async function obtenerProducto(id: number): Promise<ProductoAdmin | undefined> {
  const [producto] = await db
    .select(COLUMNAS)
    .from(productos)
    .where(eq(productos.id, id))
    .limit(1);
  return producto;
}

// Alta. La posición arranca al final del rubro (el producto nuevo sale último en
// la carta hasta que se reordene).
export async function crearProducto(data: ProductoInput): Promise<ProductoAdmin> {
  const [{ maxPos }] = await db
    .select({ maxPos: max(productos.posicion) })
    .from(productos)
    .where(
      data.rubroId === null
        ? isNull(productos.rubroId)
        : eq(productos.rubroId, data.rubroId),
    );

  const [producto] = await db
    .insert(productos)
    .values({
      nombre: data.nombre,
      descripcion: data.descripcion ?? null,
      rubroId: data.rubroId,
      precioCentavos: data.precioCentavos,
      disponible: data.disponible,
      posicion: (maxPos ?? 0) + 1,
    })
    .returning(COLUMNAS);
  return producto;
}

// Edición. Devuelve `undefined` si el id no existe (la acción avisa en vez de
// simular que guardó).
export async function actualizarProducto(
  id: number,
  data: ProductoInput,
): Promise<ProductoAdmin | undefined> {
  const [producto] = await db
    .update(productos)
    .set({
      nombre: data.nombre,
      descripcion: data.descripcion ?? null,
      rubroId: data.rubroId,
      precioCentavos: data.precioCentavos,
      disponible: data.disponible,
      actualizadoEn: new Date(),
    })
    .where(eq(productos.id, id))
    .returning(COLUMNAS);
  return producto;
}

/**
 * Mueve un producto un lugar dentro de su rubro y renumera ese rubro. Igual que
 * `moverRubro`: parte del orden de la base y bloquea las filas del rubro. `false`
 * si el producto ya no existe.
 */
export async function moverProducto(id: number, direccion: Direccion): Promise<boolean> {
  return db.transaction(async (tx) => {
    const [producto] = await tx
      .select({ rubroId: productos.rubroId })
      .from(productos)
      .where(eq(productos.id, id))
      .limit(1);
    if (!producto) return false;

    const delRubro = await tx
      .select({
        id: productos.id,
        nombre: productos.nombre,
        posicion: productos.posicion,
        rubroId: productos.rubroId,
      })
      .from(productos)
      .where(
        producto.rubroId === null
          ? isNull(productos.rubroId)
          : eq(productos.rubroId, producto.rubroId),
      )
      .orderBy(asc(productos.id))
      .for('update');
    const antes = new Map(delRubro.map((p) => [p.id, p.posicion]));
    for (const p of reordenarProducto(delRubro, id, direccion)) {
      if (antes.get(p.id) === p.posicion) continue;
      await tx.update(productos).set({ posicion: p.posicion }).where(eq(productos.id, p.id));
    }
    return true;
  });
}

// Baja. Un producto puede estar referenciado por detalles de pedidos pasados,
// pero cada detalle guarda su propio snapshot (nombre + precio al momento de la
// venta): el histórico no se pierde al borrarlo. Se desvincula el producto de
// esos detalles (`productoId` → null) y se borra en la misma transacción, para
// no violar la foreign key.
export async function borrarProducto(id: number): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .update(detallesPedido)
      .set({ productoId: null })
      .where(eq(detallesPedido.productoId, id));
    await tx.delete(productos).where(eq(productos.id, id));
  });
}

// Aumento de precio a todos los productos de un rubro (VO-6). Reusa el dominio
// puro `aplicarAumento` (con test) para que el precio que se guarda sea idéntico
// al de la vista previa; el porcentaje redondea al centavo por producto. Va en
// transacción: suben todos o no sube ninguno. Devuelve cuántos se actualizaron.
export async function aumentarPreciosDeRubro(
  rubroId: number,
  aumento: Aumento,
): Promise<number> {
  return db.transaction(async (tx) => {
    const filas = await tx
      .select({ id: productos.id, precioCentavos: productos.precioCentavos })
      .from(productos)
      .where(eq(productos.rubroId, rubroId));

    for (const fila of filas) {
      await tx
        .update(productos)
        .set({
          precioCentavos: aplicarAumento(fila.precioCentavos, aumento),
          actualizadoEn: new Date(),
        })
        .where(eq(productos.id, fila.id));
    }

    return filas.length;
  });
}
