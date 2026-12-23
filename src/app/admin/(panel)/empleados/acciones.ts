'use server';

import { empleadoInputSchema } from '@/lib/validaciones/empleado';

// Sin DB todavía (VO-1): las acciones VALIDAN pero NO persisten. Devuelven
// `pendiente` para que la UI avise con claridad.
export type ResultadoEmpleado =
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
 * Alta/edición de empleado. En edición, el PIN es opcional (en blanco = no se
 * cambia). TODO (VO-1): verificar `auth()` + rol admin, hashear el PIN (bcrypt,
 * patrón en src/auth.ts) e insertar/actualizar.
 */
export async function guardarEmpleado(
  _prev: ResultadoEmpleado,
  formData: FormData,
): Promise<ResultadoEmpleado> {
  const esEdicion = String(formData.get('id') ?? '') !== '';
  const pin = String(formData.get('pin') ?? '');
  const nombre = String(formData.get('nombre') ?? '');
  // Checkbox: presente = activo; ausente = inactivo.
  const activo = formData.get('activo') !== null;
  const usuarioRaw = String(formData.get('usuarioId') ?? '');
  const usuarioId = usuarioRaw === '' ? null : Number(usuarioRaw);

  const base = { nombre, activo, usuarioId };
  // En edición sin PIN nuevo: se valida todo menos el PIN.
  const parsed =
    esEdicion && pin === ''
      ? empleadoInputSchema.omit({ pin: true }).safeParse(base)
      : empleadoInputSchema.safeParse({ ...base, pin });

  if (!parsed.success) {
    return { estado: 'error', errores: erroresPorCampo(parsed.error.issues) };
  }

  return {
    estado: 'pendiente',
    mensaje: esEdicion
      ? 'Datos validados. Se guardarán cuando se conecte la base (VO-1).'
      : 'Empleado validado. Se creará cuando se conecte la base (VO-1).',
  };
}

/** Baja de empleado. Stub hasta VO-1. */
export async function eliminarEmpleado(
  _prev: ResultadoEmpleado,
  formData: FormData,
): Promise<ResultadoEmpleado> {
  const id = String(formData.get('id') ?? 'desconocido');
  return {
    estado: 'pendiente',
    mensaje: `El empleado #${id} se eliminará cuando se conecte la base (VO-1).`,
  };
}
