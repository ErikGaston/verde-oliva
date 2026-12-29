import { and, asc, eq, inArray, not } from 'drizzle-orm';
import { db } from '.';
import { adicionales, detalleAdicionales, detallesPedido, pedidos } from './schema';
import type { AdicionalInput } from '@/lib/validaciones/adicional';

// Capa de acceso a `adicionales` (VO-27): la lista global de extras con precio.

export type Adicional = Pick<
  typeof adicionales.$inferSelect,
  'id' | 'nombre' | 'precioCentavos' | 'activo'
>;

const COLUMNAS = {
  id: adicionales.id,
  nombre: adicionales.nombre,
  precioCentavos: adicionales.precioCentavos,
  activo: adicionales.activo,
};

/** Todos, activos o no: es lo que administra el ABM. Orden alfabético. */
export async function listarAdicionales(): Promise<Adicional[]> {
  return db
    .select(COLUMNAS)
    .from(adicionales)
    .orderBy(asc(adicionales.nombre), asc(adicionales.id));
}

/** Los que se pueden tildar al tomar un pedido o en el menú público. */
export async function listarAdicionalesActivos(): Promise<Adicional[]> {
  return db
    .select(COLUMNAS)
    .from(adicionales)
    .where(eq(adicionales.activo, true))
    .orderBy(asc(adicionales.nombre), asc(adicionales.id));
}

export async function crearAdicional(data: AdicionalInput): Promise<void> {
  await db.insert(adicionales).values({
    nombre: data.nombre,
    precioCentavos: data.precioCentavos,
    activo: data.activo,
  });
}

/** Cambia solo los campos que recibe. `false` si el adicional ya no existe. */
export async function actualizarAdicional(
  id: number,
  cambios: Partial<AdicionalInput>,
): Promise<boolean> {
  const filas = await db
    .update(adicionales)
    .set({ ...cambios, actualizadoEn: new Date() })
    .where(eq(adicionales.id, id))
    .returning({ id: adicionales.id });
  return filas.length > 0;
}

/**
 * Baja. Los pedidos terminados guardan nombre y precio del adicional, así que no
 * pierden nada: solo se desvincula el id. Si lo usa un pedido abierto se bloquea,
 * porque al editar ese pedido el adicional se caería de la línea, con su precio.
 */
export async function borrarAdicional(
  id: number,
): Promise<{ ok: true } | { ok: false; motivo: 'en-pedido-abierto' }> {
  return db.transaction(async (tx) => {
    const [abierto] = await tx
      .select({ id: pedidos.id })
      .from(detalleAdicionales)
      .innerJoin(detallesPedido, eq(detalleAdicionales.detalleId, detallesPedido.id))
      .innerJoin(pedidos, eq(detallesPedido.pedidoId, pedidos.id))
      .where(
        and(
          eq(detalleAdicionales.adicionalId, id),
          not(inArray(pedidos.estado, ['entregado', 'cancelado'])),
        ),
      )
      .limit(1);
    if (abierto) return { ok: false, motivo: 'en-pedido-abierto' };

    await tx
      .update(detalleAdicionales)
      .set({ adicionalId: null })
      .where(eq(detalleAdicionales.adicionalId, id));
    await tx.delete(adicionales).where(eq(adicionales.id, id));
    return { ok: true };
  });
}
