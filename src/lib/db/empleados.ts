import { asc, count, eq } from 'drizzle-orm';
import { db } from '.';
import { empleados, fichajes, usuarios } from './schema';

// Capa de acceso a `empleados` (RRHH). Mismo patrón que `usuarios.ts`.
// IMPORTANTE: nunca se expone `pinHash` a la UI — las COLUMNAS lo dejan afuera.

// Vista de empleado para el admin: sin el hash del PIN. `usuarioNombre` sale del
// left join a usuarios (null si no tiene usuario vinculado).
export type EmpleadoAdmin = Pick<
  typeof empleados.$inferSelect,
  'id' | 'nombre' | 'activo' | 'usuarioId'
> & { usuarioNombre: string | null };

// Datos ya validados y normalizados que vienen del schema de validación. El hash
// del PIN se calcula aparte, en la acción.
export type DatosEmpleado = { nombre: string; activo: boolean; usuarioId: number | null };

const COLUMNAS = {
  id: empleados.id,
  nombre: empleados.nombre,
  activo: empleados.activo,
  usuarioId: empleados.usuarioId,
  usuarioNombre: usuarios.nombre,
};

export async function listarEmpleados(): Promise<EmpleadoAdmin[]> {
  return db
    .select(COLUMNAS)
    .from(empleados)
    .leftJoin(usuarios, eq(empleados.usuarioId, usuarios.id))
    .orderBy(asc(empleados.nombre), asc(empleados.id));
}

export async function obtenerEmpleado(id: number): Promise<EmpleadoAdmin | undefined> {
  const [empleado] = await db
    .select(COLUMNAS)
    .from(empleados)
    .leftJoin(usuarios, eq(empleados.usuarioId, usuarios.id))
    .where(eq(empleados.id, id))
    .limit(1);
  return empleado;
}

// Alta. `pinHash` ya viene hasheado (bcrypt) desde la acción.
export async function crearEmpleado(datos: DatosEmpleado, pinHash: string): Promise<void> {
  await db.insert(empleados).values({
    nombre: datos.nombre,
    pinHash,
    activo: datos.activo,
    usuarioId: datos.usuarioId,
  });
}

// Edición. `pinHash` opcional: si no se pasa, no se toca el PIN. Devuelve `false`
// si el id no existe (la acción avisa en vez de simular que guardó).
export async function actualizarEmpleado(
  id: number,
  datos: DatosEmpleado,
  pinHash?: string,
): Promise<boolean> {
  const filas = await db
    .update(empleados)
    .set({
      nombre: datos.nombre,
      activo: datos.activo,
      usuarioId: datos.usuarioId,
      ...(pinHash ? { pinHash } : {}),
      actualizadoEn: new Date(),
    })
    .where(eq(empleados.id, id))
    .returning({ id: empleados.id });
  return filas.length > 0;
}

// Cuántos fichajes tiene un empleado. Se usa para no borrar a alguien con
// historial: los fichajes son la base de la liquidación, así que un empleado con
// marcas se desactiva, no se borra.
export async function contarFichajesDeEmpleado(id: number): Promise<number> {
  const [fila] = await db
    .select({ total: count() })
    .from(fichajes)
    .where(eq(fichajes.empleadoId, id));
  return fila?.total ?? 0;
}

// Baja. Solo se llama cuando el empleado no tiene fichajes (lo chequea la acción),
// así no se viola la foreign key de `fichajes.empleado_id`.
export async function borrarEmpleado(id: number): Promise<void> {
  await db.delete(empleados).where(eq(empleados.id, id));
}
