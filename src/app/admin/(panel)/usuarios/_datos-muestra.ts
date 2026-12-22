import type { usuarios } from '@/lib/db/schema';
import type { RolUsuario } from '@/lib/validaciones/usuario';

// Vista de usuario para la UI: nunca incluye el hash de la contraseña.
export type UsuarioMuestra = Pick<typeof usuarios.$inferSelect, 'id' | 'nombre' | 'email' | 'rol'>;

export const ROL_LABEL: Record<RolUsuario, string> = {
  admin: 'Administrador',
  operador: 'Operador',
};

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1 + seed).
export const USUARIOS_MUESTRA: UsuarioMuestra[] = [
  { id: 1, nombre: 'Gabi Pérez', email: 'gabi@verdeoliva.com.ar', rol: 'admin' },
  { id: 2, nombre: 'Lucía Gómez', email: 'lucia@verdeoliva.com.ar', rol: 'operador' },
  { id: 3, nombre: 'Martín Ruiz', email: 'martin@verdeoliva.com.ar', rol: 'operador' },
];

export function usuarioMuestraPorId(id: number): UsuarioMuestra | undefined {
  return USUARIOS_MUESTRA.find((u) => u.id === id);
}
