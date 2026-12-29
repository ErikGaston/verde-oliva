import { and, asc, count, eq, isNotNull, ne, sql } from 'drizzle-orm';
import { db } from '.';
import { productos, rubros } from './schema';
import {
  type Direccion,
  reordenar,
  type Rubro,
  siguientePosicion,
} from '@/lib/rubros/rubros';

// Capa de acceso a `rubros` (VO-21). El orden lo resuelve el dominio puro
// (src/lib/rubros/rubros.ts), que es el mismo que usa la pantalla.

const COLUMNAS = {
  id: rubros.id,
  nombre: rubros.nombre,
  posicion: rubros.posicion,
  activo: rubros.activo,
};

// Todos los rubros, activos e inactivos: el admin los ve todos para asignar y
// filtrar. El menú público filtra los activos por su cuenta (ver app/menu).
export async function listarRubros(): Promise<Rubro[]> {
  return db
    .select(COLUMNAS)
    .from(rubros)
    .orderBy(asc(rubros.posicion), asc(rubros.nombre));
}

/** Cuántos productos tiene cada rubro (los que no tienen ninguno no aparecen). */
export async function contarProductosPorRubro(): Promise<Record<number, number>> {
  const filas = await db
    .select({ rubroId: productos.rubroId, cantidad: count() })
    .from(productos)
    .where(isNotNull(productos.rubroId))
    .groupBy(productos.rubroId);
  return Object.fromEntries(filas.map((f) => [f.rubroId, f.cantidad]));
}

/**
 * true si ya hay otro rubro con ese nombre, sin distinguir mayúsculas. El índice
 * único de la base sí las distingue ("Pizzas" y "pizzas" entrarían los dos).
 */
export async function existeRubro(nombre: string, exceptoId?: number): Promise<boolean> {
  const mismoNombre = sql`lower(${rubros.nombre}) = lower(${nombre})`;
  const [fila] = await db
    .select({ id: rubros.id })
    .from(rubros)
    .where(exceptoId === undefined ? mismoNombre : and(mismoNombre, ne(rubros.id, exceptoId)))
    .limit(1);
  return fila !== undefined;
}

/** Alta: el rubro nuevo va al final del menú. */
export async function crearRubro(nombre: string): Promise<void> {
  await db.transaction(async (tx) => {
    const actuales = await tx.select({ posicion: rubros.posicion }).from(rubros).for('update');
    await tx.insert(rubros).values({ nombre, posicion: siguientePosicion(actuales) });
  });
}

/** Cambia el nombre o si está activo. `false` si el rubro ya no existe. */
export async function actualizarRubro(
  id: number,
  cambios: Partial<Pick<Rubro, 'nombre' | 'activo'>>,
): Promise<boolean> {
  const filas = await db
    .update(rubros)
    .set({ ...cambios, actualizadoEn: new Date() })
    .where(eq(rubros.id, id))
    .returning({ id: rubros.id });
  return filas.length > 0;
}

/**
 * Mueve el rubro un lugar y renumera. Parte del orden que está en la base (no del
 * que ve la pantalla) y bloquea las filas: dos terminales ordenando a la vez no se
 * pisan.
 */
export async function moverRubro(id: number, direccion: Direccion): Promise<void> {
  await db.transaction(async (tx) => {
    const actuales = await tx.select(COLUMNAS).from(rubros).orderBy(asc(rubros.id)).for('update');
    const antes = new Map(actuales.map((r) => [r.id, r.posicion]));
    for (const r of reordenar(actuales, id, direccion)) {
      if (antes.get(r.id) === r.posicion) continue;
      await tx.update(rubros).set({ posicion: r.posicion }).where(eq(rubros.id, r.id));
    }
  });
}

/**
 * Baja. Un rubro con productos no se borra (se desactiva): si no, sus productos
 * desaparecerían del menú sin aviso.
 */
export async function borrarRubro(
  id: number,
): Promise<{ ok: true } | { ok: false; motivo: 'tiene-productos' }> {
  const [usado] = await db
    .select({ id: productos.id })
    .from(productos)
    .where(eq(productos.rubroId, id))
    .limit(1);
  if (usado) return { ok: false, motivo: 'tiene-productos' };
  await db.delete(rubros).where(eq(rubros.id, id));
  return { ok: true };
}
