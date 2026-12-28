import { asc, eq } from 'drizzle-orm';
import { db } from '.';
import { adicionales } from './schema';

// Capa de acceso a `adicionales` (VO-27). Por ahora SOLO LECTURA: la usa el alta
// de pedidos (VO-8) para ofrecer los adicionales reales en el selector, de modo
// que el `adicional_id` que se guarda en `detalle_adicionales` sea válido. El ABM
// (crear/editar/borrar) lo conecta VO-27 al persistir su pantalla; cuando lo haga,
// extiende este mismo archivo siguiendo el patrón de `productos.ts`.

// Vista de adicional para la UI. Estructuralmente igual a `AdicionalMuestra`, que
// ya consumen los componentes.
export type AdicionalActivo = Pick<
  typeof adicionales.$inferSelect,
  'id' | 'nombre' | 'precioCentavos' | 'activo'
>;

const COLUMNAS = {
  id: adicionales.id,
  nombre: adicionales.nombre,
  precioCentavos: adicionales.precioCentavos,
  activo: adicionales.activo,
};

// Adicionales activos, para tildar sobre una línea del pedido. Orden alfabético.
export async function listarAdicionalesActivos(): Promise<AdicionalActivo[]> {
  return db
    .select(COLUMNAS)
    .from(adicionales)
    .where(eq(adicionales.activo, true))
    .orderBy(asc(adicionales.nombre), asc(adicionales.id));
}
