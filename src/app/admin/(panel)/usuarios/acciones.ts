'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { auth } from '@/auth';
import { usuarioInputSchema } from '@/lib/validaciones/usuario';
import {
  actualizarUsuario,
  borrarUsuario,
  contarAdmins,
  crearUsuario,
  obtenerUsuario,
} from '@/lib/db/usuarios';

export type ResultadoUsuario =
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

// Gestionar usuarios es SOLO para administradores. Se verifica dentro de cada
// acción (una Server Action es un endpoint POST sin la sesión de la página):
// esconder el ítem del rail no alcanza.
async function exigirAdmin() {
  const session = await auth();
  if (!session?.user) {
    return { ok: false as const, error: 'Tenés que iniciar sesión.' };
  }
  if (session.user.rol !== 'admin') {
    return { ok: false as const, error: 'Solo un administrador puede gestionar usuarios.' };
  }
  return { ok: true as const, session };
}

// Unicidad de email violada = código SQLSTATE 23505. Drizzle envuelve el error
// de postgres en un DrizzleQueryError y deja el código en `.cause`, así que se
// recorre la cadena de causas, no solo el error de arriba.
function esEmailDuplicado(e: unknown): boolean {
  let actual: unknown = e;
  for (let i = 0; i < 5 && actual; i++) {
    if (
      typeof actual === 'object' &&
      actual !== null &&
      'code' in actual &&
      (actual as { code?: string }).code === '23505'
    ) {
      return true;
    }
    actual = (actual as { cause?: unknown }).cause;
  }
  return false;
}

/**
 * Alta/edición de usuario del staff. En edición, la contraseña es opcional (en
 * blanco = no se cambia). La contraseña se hashea con bcrypt antes de guardar
 * (nunca en texto plano). El email es `unique` en la base.
 */
export async function guardarUsuario(
  _prev: ResultadoUsuario,
  formData: FormData,
): Promise<ResultadoUsuario> {
  const guard = await exigirAdmin();
  if (!guard.ok) {
    return { estado: 'error', errores: { form: guard.error } };
  }

  const idRaw = String(formData.get('id') ?? '').trim();
  const id = idRaw === '' ? null : Number(idRaw);
  if (id !== null && !Number.isInteger(id)) {
    return { estado: 'error', errores: { form: 'Usuario inválido.' } };
  }
  const esEdicion = id !== null;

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

  const datos = {
    nombre: parsed.data.nombre,
    email: parsed.data.email,
    rol: parsed.data.rol,
  };

  try {
    if (!esEdicion) {
      const passwordHash = await bcrypt.hash(password, 12);
      await crearUsuario(datos, passwordHash);
    } else {
      // No dejar al local sin ningún admin si se degrada al último.
      if (datos.rol === 'operador') {
        const actual = await obtenerUsuario(id);
        if (actual?.rol === 'admin' && (await contarAdmins()) <= 1) {
          return {
            estado: 'error',
            errores: { rol: 'No podés dejar al local sin ningún administrador.' },
          };
        }
      }
      const passwordHash = password !== '' ? await bcrypt.hash(password, 12) : undefined;
      const actualizado = await actualizarUsuario(id, datos, passwordHash);
      if (!actualizado) {
        return { estado: 'error', errores: { form: 'No se encontró el usuario.' } };
      }
    }
  } catch (e) {
    if (esEmailDuplicado(e)) {
      return { estado: 'error', errores: { email: 'Ese email ya está en uso.' } };
    }
    throw e;
  }

  revalidatePath('/admin/usuarios');
  redirect('/admin/usuarios');
}

/**
 * Baja de usuario. No permite borrarse a sí mismo ni borrar al único
 * administrador (dejaría el local sin acceso).
 */
export async function eliminarUsuario(
  _prev: ResultadoUsuario,
  formData: FormData,
): Promise<ResultadoUsuario> {
  const guard = await exigirAdmin();
  if (!guard.ok) {
    return { estado: 'error', errores: { form: guard.error } };
  }

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) {
    return { estado: 'error', errores: { form: 'Usuario inválido.' } };
  }

  const usuario = await obtenerUsuario(id);
  if (!usuario) {
    return { estado: 'error', errores: { form: 'No se encontró el usuario.' } };
  }
  // El id de la sesión no está poblado (el callback de auth.ts solo expone el
  // rol); el email sí, y es único, así que identifica al usuario propio.
  if (usuario.email === guard.session.user.email) {
    return { estado: 'error', errores: { form: 'No podés eliminar tu propio usuario.' } };
  }
  if (usuario.rol === 'admin' && (await contarAdmins()) <= 1) {
    return { estado: 'error', errores: { form: 'No podés eliminar al único administrador.' } };
  }

  await borrarUsuario(id);
  revalidatePath('/admin/usuarios');
  redirect('/admin/usuarios');
}
