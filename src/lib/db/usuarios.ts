import { asc, count, eq } from 'drizzle-orm';
import { db } from '.';
import { empleados, pedidos, usuarios } from './schema';
import type { RolUsuario } from '@/lib/validaciones/usuario';

// Capa de acceso a `usuarios` (staff del admin). Mismo patrón que `productos.ts`.
// IMPORTANTE: nunca se expone `passwordHash` a la UI — `COLUMNAS` lo deja afuera.

export type UsuarioAdmin = Pick<
  typeof usuarios.$inferSelect,
  'id' | 'nombre' | 'email' | 'rol'
>;

// Datos ya validados y normalizados (email en minúscula, nombre con trim) que
// vienen del schema de validación. El hash se calcula aparte, en la acción.
export type DatosUsuario = { nombre: string; email: string; rol: RolUsuario };

const COLUMNAS = {
  id: usuarios.id,
  nombre: usuarios.nombre,
  email: usuarios.email,
  rol: usuarios.rol,
};

export async function listarUsuarios(): Promise<UsuarioAdmin[]> {
  return db.select(COLUMNAS).from(usuarios).orderBy(asc(usuarios.nombre), asc(usuarios.id));
}

export async function obtenerUsuario(id: number): Promise<UsuarioAdmin | undefined> {
  const [usuario] = await db
    .select(COLUMNAS)
    .from(usuarios)
    .where(eq(usuarios.id, id))
    .limit(1);
  return usuario;
}

// Cuántos administradores hay. Se usa para no dejar al local sin ningún admin
// (ni borrando ni degradando al último).
export async function contarAdmins(): Promise<number> {
  const [fila] = await db
    .select({ total: count() })
    .from(usuarios)
    .where(eq(usuarios.rol, 'admin'));
  return fila?.total ?? 0;
}

// Alta. `passwordHash` ya viene hasheado (bcrypt) desde la acción. El email es
// `unique` en la base: un duplicado lanza y la acción lo traduce a un error de
// campo.
export async function crearUsuario(
  datos: DatosUsuario,
  passwordHash: string,
): Promise<UsuarioAdmin> {
  const [usuario] = await db
    .insert(usuarios)
    .values({
      nombre: datos.nombre,
      email: datos.email,
      passwordHash,
      rol: datos.rol,
    })
    .returning(COLUMNAS);
  return usuario;
}

// Edición. `passwordHash` opcional: si no se pasa, no se toca la contraseña.
// Devuelve `undefined` si el id no existe.
export async function actualizarUsuario(
  id: number,
  datos: DatosUsuario,
  passwordHash?: string,
): Promise<UsuarioAdmin | undefined> {
  const [usuario] = await db
    .update(usuarios)
    .set({
      nombre: datos.nombre,
      email: datos.email,
      rol: datos.rol,
      ...(passwordHash ? { passwordHash } : {}),
    })
    .where(eq(usuarios.id, id))
    .returning(COLUMNAS);
  return usuario;
}

// Baja. `usuarios.id` lo referencian `pedidos.usuario_id`, `pedidos.cancelado_por`
// y `empleados.usuario_id` (todas nullable). Se desvinculan (→ null) en una
// transacción antes de borrar para no violar las foreign keys: los pedidos y
// empleados quedan, solo pierden el vínculo con el usuario borrado.
export async function borrarUsuario(id: number): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.update(pedidos).set({ usuarioId: null }).where(eq(pedidos.usuarioId, id));
    await tx.update(pedidos).set({ canceladoPor: null }).where(eq(pedidos.canceladoPor, id));
    await tx.update(empleados).set({ usuarioId: null }).where(eq(empleados.usuarioId, id));
    await tx.delete(usuarios).where(eq(usuarios.id, id));
  });
}
