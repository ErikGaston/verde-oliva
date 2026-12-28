import type { usuarios } from '@/lib/db/schema';
import type { RolUsuario } from '@/lib/validaciones/usuario';

// Vista de usuario para la UI: nunca incluye el hash de la contraseña.
// (Estructuralmente igual a `UsuarioAdmin` de la capa de datos.)
export type UsuarioMuestra = Pick<typeof usuarios.$inferSelect, 'id' | 'nombre' | 'email' | 'rol'>;

// Etiqueta visible de cada rol.
export const ROL_LABEL: Record<RolUsuario, string> = {
  admin: 'Administrador',
  operador: 'Operador',
};

// ⚠️ DATOS DE MUESTRA — el ABM de usuarios (VO-13) ya persiste de verdad y no
// los usa. Siguen acá porque el stub de empleados (VO-29) los consume para el
// selector "vincular a usuario" hasta que ese ticket conecte su persistencia.
export const USUARIOS_MUESTRA: UsuarioMuestra[] = [
  { id: 1, nombre: 'Gabi Pérez', email: 'gabi@verdeoliva.com.ar', rol: 'admin' },
  { id: 2, nombre: 'Lucía Gómez', email: 'lucia@verdeoliva.com.ar', rol: 'operador' },
  { id: 3, nombre: 'Martín Ruiz', email: 'martin@verdeoliva.com.ar', rol: 'operador' },
];

export function usuarioMuestraPorId(id: number): UsuarioMuestra | undefined {
  return USUARIOS_MUESTRA.find((u) => u.id === id);
}
