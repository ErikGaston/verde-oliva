'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { auth } from '@/auth';
import { empleadoInputSchema } from '@/lib/validaciones/empleado';
import {
  actualizarEmpleado,
  borrarEmpleado,
  contarFichajesDeEmpleado,
  crearEmpleado,
  obtenerEmpleado,
} from '@/lib/db/empleados';

export type ResultadoEmpleado =
  | { estado: 'inicial' }
  | { estado: 'error'; errores: Record<string, string> };

function erroresPorCampo(
  issues: { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const issue of issues) {
    const campo = String(issue.path[0] ?? 'form');
    if (!errores[campo]) errores[campo] = issue.message;
  }
  return errores;
}

// Gestionar empleados es SOLO para administradores (igual que usuarios). Se
// verifica dentro de cada acción: una Server Action es un endpoint POST sin la
// sesión de la página, así que esconder el ítem del rail no alcanza.
async function exigirAdmin() {
  const session = await auth();
  if (!session?.user) {
    return { ok: false as const, error: 'Tenés que iniciar sesión.' };
  }
  if (session.user.rol !== 'admin') {
    return { ok: false as const, error: 'Solo un administrador puede gestionar empleados.' };
  }
  return { ok: true as const, session };
}

/**
 * Alta/edición de empleado. En edición, el PIN es opcional (en blanco = no se
 * cambia). El PIN de 4 dígitos se hashea con bcrypt antes de guardar (nunca en
 * texto plano, misma regla que las contraseñas del admin).
 */
export async function guardarEmpleado(
  _prev: ResultadoEmpleado,
  formData: FormData,
): Promise<ResultadoEmpleado> {
  const guard = await exigirAdmin();
  if (!guard.ok) {
    return { estado: 'error', errores: { form: guard.error } };
  }

  const idRaw = String(formData.get('id') ?? '').trim();
  const id = idRaw === '' ? null : Number(idRaw);
  if (id !== null && !Number.isInteger(id)) {
    return { estado: 'error', errores: { form: 'Empleado inválido.' } };
  }
  const esEdicion = id !== null;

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

  const datos = {
    nombre: parsed.data.nombre,
    activo: parsed.data.activo,
    usuarioId: parsed.data.usuarioId ?? null,
  };

  if (!esEdicion) {
    const pinHash = await bcrypt.hash(pin, 12);
    await crearEmpleado(datos, pinHash);
  } else {
    const pinHash = pin !== '' ? await bcrypt.hash(pin, 12) : undefined;
    const actualizado = await actualizarEmpleado(id, datos, pinHash);
    if (!actualizado) {
      return { estado: 'error', errores: { form: 'No se encontró el empleado.' } };
    }
  }

  revalidatePath('/admin/empleados');
  redirect('/admin/empleados');
}

/**
 * Baja de empleado. Si ya tiene fichajes registrados no se borra (se perdería el
 * historial para la liquidación): se avisa que lo desactive en su lugar.
 */
export async function eliminarEmpleado(
  _prev: ResultadoEmpleado,
  formData: FormData,
): Promise<ResultadoEmpleado> {
  const guard = await exigirAdmin();
  if (!guard.ok) {
    return { estado: 'error', errores: { form: guard.error } };
  }

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) {
    return { estado: 'error', errores: { form: 'Empleado inválido.' } };
  }

  const empleado = await obtenerEmpleado(id);
  if (!empleado) {
    return { estado: 'error', errores: { form: 'No se encontró el empleado.' } };
  }

  if ((await contarFichajesDeEmpleado(id)) > 0) {
    return {
      estado: 'error',
      errores: {
        form: 'Este empleado tiene fichajes registrados. Desactivalo en vez de borrarlo para no perder el historial.',
      },
    };
  }

  await borrarEmpleado(id);
  revalidatePath('/admin/empleados');
  redirect('/admin/empleados');
}
