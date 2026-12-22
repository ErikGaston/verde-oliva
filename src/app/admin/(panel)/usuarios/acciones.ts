'use server';

import { usuarioInputSchema } from '@/lib/validaciones/usuario';

// Sin DB todavía (VO-1): las acciones VALIDAN pero NO persisten. Devuelven
// `pendiente` para que la UI avise con claridad.
export type ResultadoUsuario =
  | { estado: 'inicial' }
  | { estado: 'pendiente'; mensaje: string }
  | { estado: 'error'; errores: Record<string, string> };

function erroresPorCampo(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const issue of issues) {
    const campo = String(issue.path[0] ?? 'form');
    if (!errores[campo]) errores[campo] = issue.message;
  }
  return errores;
}

/**
 * Alta/edición de usuario del staff. En edición, la contraseña es opcional (en
 * blanco = no se cambia). TODO (VO-1): verificar `auth()` + rol admin, hashear la
 * contraseña (bcrypt, patrón en src/auth.ts) e insertar/actualizar; el email es
 * `unique` en la base.
 */
export async function guardarUsuario(
  _prev: ResultadoUsuario,
  formData: FormData,
): Promise<ResultadoUsuario> {
  const esEdicion = String(formData.get('id') ?? '') !== '';
  const password = String(formData.get('password') ?? '');
  const nombre = String(formData.get('nombre') ?? '');
  const email = String(formData.get('email') ?? '');
  const rol = String(formData.get('rol') ?? 'operador');

  // En edición sin contraseña nueva: se valida todo menos la contraseña.
  const parsed =
    esEdicion && password === ''
      ? usuarioInputSchema.omit({ password: true }).safeParse({ nombre, email, rol })
      : usuarioInputSchema.safeParse({ nombre, email, rol, password });

  if (!parsed.success) {
    return { estado: 'error', errores: erroresPorCampo(parsed.error.issues) };
  }

  return {
    estado: 'pendiente',
    mensaje: esEdicion
      ? 'Datos validados. Se guardarán cuando se conecte la base (VO-1).'
      : 'Usuario validado. Se creará cuando se conecte la base (VO-1).',
  };
}

/** Baja de usuario. Stub hasta VO-1. TODO: no permitir borrar al último admin ni a sí mismo. */
export async function eliminarUsuario(
  _prev: ResultadoUsuario,
  formData: FormData,
): Promise<ResultadoUsuario> {
  const id = String(formData.get('id') ?? 'desconocido');
  return {
    estado: 'pendiente',
    mensaje: `El usuario #${id} se eliminará cuando se conecte la base (VO-1).`,
  };
}
