import { asc, eq } from 'drizzle-orm';
import { db } from '.';
import { productos, rubros } from './schema';

export type ItemCarta = { nombre: string; precioCentavos: number };
export type CartaRubro = { nombre: string; items: ItemCarta[] };

// Carta para el visor al cliente (VO-35): rubros activos con sus productos
// disponibles, en el orden de la carta. Solo lectura, sin escritura. Mismo
// criterio que el menú público (`app/menu`): rubro activo + producto disponible.
// Un rubro sin productos disponibles no aparece.
export async function listarCartaVisor(): Promise<CartaRubro[]> {
  const [rubrosActivos, items] = await Promise.all([
    db
      .select({ id: rubros.id, nombre: rubros.nombre })
      .from(rubros)
      .where(eq(rubros.activo, true))
      .orderBy(asc(rubros.posicion), asc(rubros.nombre)),
    db
      .select({
        nombre: productos.nombre,
        precioCentavos: productos.precioCentavos,
        rubroId: productos.rubroId,
      })
      .from(productos)
      .where(eq(productos.disponible, true))
      .orderBy(asc(productos.posicion), asc(productos.id)),
  ]);

  return rubrosActivos
    .map((r) => ({
      nombre: r.nombre,
      items: items
        .filter((p) => p.rubroId === r.id)
        .map((p) => ({ nombre: p.nombre, precioCentavos: p.precioCentavos })),
    }))
    .filter((r) => r.items.length > 0);
}
