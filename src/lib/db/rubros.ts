import { asc } from 'drizzle-orm';
import { db } from '.';
import { rubros } from './schema';
import type { Rubro } from '@/lib/rubros/rubros';

// Capa de acceso a `rubros`. Por ahora solo lectura: el ABM de rubros (alta,
// reorden, baja) es VO-21 y suma sus funciones acá cuando conecte su persistencia.

// Todos los rubros, activos e inactivos: el admin los ve todos para asignar y
// filtrar. El menú público filtra los activos por su cuenta (ver app/menu).
export async function listarRubros(): Promise<Rubro[]> {
  return db
    .select({
      id: rubros.id,
      nombre: rubros.nombre,
      posicion: rubros.posicion,
      activo: rubros.activo,
    })
    .from(rubros)
    .orderBy(asc(rubros.posicion), asc(rubros.nombre));
}
