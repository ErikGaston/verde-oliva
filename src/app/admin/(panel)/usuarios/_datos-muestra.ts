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

// El tipo `UsuarioMuestra` y `ROL_LABEL` siguen en uso (el form de empleados tipa
// su selector "vincular a usuario" con él, y las vistas de usuarios usan la
// etiqueta). Los datos de muestra se eliminaron al conectar VO-29: empleados ya
// lee los usuarios reales con `listarUsuarios()`.
