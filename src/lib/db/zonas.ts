import { asc, eq } from 'drizzle-orm';
import { db } from '.';
import { pedidos, zonasEnvio } from './schema';
import type { ZonaInput } from '@/lib/validaciones/zona';

// Capa de acceso a `zonas_envio`. Las rutas y acciones pasan por acá, no arman
// queries sueltas (regla de la skill `datos-drizzle`). Mismo patrón que
// `productos.ts`.

// Vista de zona para el admin.
export type ZonaAdmin = Pick<
  typeof zonasEnvio.$inferSelect,
  'id' | 'nombre' | 'costoEnvioCentavos' | 'activa'
>;

const COLUMNAS = {
  id: zonasEnvio.id,
  nombre: zonasEnvio.nombre,
  costoEnvioCentavos: zonasEnvio.costoEnvioCentavos,
  activa: zonasEnvio.activa,
};

// Todas las zonas, activas o no: el admin las ve todas. Orden alfabético por
// nombre, después por id (estable).
export async function listarZonas(): Promise<ZonaAdmin[]> {
  return db
    .select(COLUMNAS)
    .from(zonasEnvio)
    .orderBy(asc(zonasEnvio.nombre), asc(zonasEnvio.id));
}

/** Las zonas a las que se está enviando, para que el cliente elija en el menú. */
export async function listarZonasActivas(): Promise<Omit<ZonaAdmin, 'activa'>[]> {
  return db
    .select({
      id: zonasEnvio.id,
      nombre: zonasEnvio.nombre,
      costoEnvioCentavos: zonasEnvio.costoEnvioCentavos,
    })
    .from(zonasEnvio)
    .where(eq(zonasEnvio.activa, true))
    .orderBy(asc(zonasEnvio.nombre), asc(zonasEnvio.id));
}

export async function crearZona(data: ZonaInput): Promise<ZonaAdmin> {
  const [zona] = await db
    .insert(zonasEnvio)
    .values({
      nombre: data.nombre,
      costoEnvioCentavos: data.costoEnvioCentavos,
      activa: data.activa,
    })
    .returning(COLUMNAS);
  return zona;
}

// Edición. Devuelve `undefined` si el id no existe (la acción avisa en vez de
// simular que guardó).
export async function actualizarZona(
  id: number,
  data: ZonaInput,
): Promise<ZonaAdmin | undefined> {
  const [zona] = await db
    .update(zonasEnvio)
    .set({
      nombre: data.nombre,
      costoEnvioCentavos: data.costoEnvioCentavos,
      activa: data.activa,
    })
    .where(eq(zonasEnvio.id, id))
    .returning(COLUMNAS);
  return zona;
}

// Baja. A diferencia de un producto, un pedido NO guarda snapshot de la zona
// (solo referencia `zona_envio_id`): borrar una zona usada por pedidos pasados
// rompería el histórico y los reportes por zona. Por eso se BLOQUEA la baja si
// la zona tiene pedidos asociados (mismo criterio que rubros con productos); la
// alternativa es desactivarla (`activa` → false).
export async function borrarZona(
  id: number,
): Promise<{ ok: true } | { ok: false; motivo: 'tiene-pedidos' }> {
  const [usada] = await db
    .select({ id: pedidos.id })
    .from(pedidos)
    .where(eq(pedidos.zonaEnvioId, id))
    .limit(1);
  if (usada) {
    return { ok: false, motivo: 'tiene-pedidos' };
  }
  await db.delete(zonasEnvio).where(eq(zonasEnvio.id, id));
  return { ok: true };
}
