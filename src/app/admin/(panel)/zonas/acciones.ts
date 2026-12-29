'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { pesosACentavos } from '@/lib/dinero';
import { zonaInputSchema } from '@/lib/validaciones/zona';
import { actualizarZona, borrarZona, crearZona } from '@/lib/db/zonas';

// Resultado de una acción de zona. `ok` = guardó/borró bien (la UI limpia el
// form); `error` = problemas de validación o de permisos (por campo).
export type ResultadoZona =
  | { estado: 'inicial' }
  | { estado: 'ok' }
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

/**
 * Alta/edición de zona de envío. Verifica la sesión DENTRO de la acción (una
 * Server Action es un endpoint POST sin la sesión de la página), valida con el
 * schema de dominio y persiste vía la capa de datos. El campo oculto `id`
 * distingue alta (vacío) de edición.
 */
export async function guardarZona(
  _prev: ResultadoZona,
  formData: FormData,
): Promise<ResultadoZona> {
  const session = await auth();
  if (!session) {
    return { estado: 'error', errores: { form: 'Tenés que iniciar sesión.' } };
  }
  // Las zonas de envío (y su costo) son solo del administrador (decisión D2).
  if (session.user?.rol !== 'admin') {
    return { estado: 'error', errores: { form: 'Solo un administrador puede gestionar zonas.' } };
  }

  const idRaw = String(formData.get('id') ?? '').trim();
  const id = idRaw === '' ? null : Number(idRaw);
  if (id !== null && !Number.isInteger(id)) {
    return { estado: 'error', errores: { form: 'Zona inválida.' } };
  }

  const costoRaw = String(formData.get('costo') ?? '').trim();
  let costoEnvioCentavos: number;
  try {
    costoEnvioCentavos = pesosACentavos(costoRaw || '0');
  } catch {
    return { estado: 'error', errores: { costoEnvioCentavos: 'Ingresá un costo válido.' } };
  }

  const parsed = zonaInputSchema.safeParse({
    nombre: String(formData.get('nombre') ?? ''),
    costoEnvioCentavos,
    activa: true,
  });
  if (!parsed.success) {
    return { estado: 'error', errores: erroresPorCampo(parsed.error.issues) };
  }

  if (id === null) {
    await crearZona(parsed.data);
  } else {
    // Editar no toca `activa`: eso se cambia con el interruptor de la lista.
    const { nombre } = parsed.data;
    const actualizada = await actualizarZona(id, { nombre, costoEnvioCentavos });
    if (!actualizada) {
      return { estado: 'error', errores: { form: 'No se encontró la zona.' } };
    }
  }

  revalidatePath('/admin/zonas');
  revalidatePath('/menu');
  return { estado: 'ok' };
}

/**
 * Activa o desactiva una zona. Una inactiva no se ofrece en el menú público ni al
 * tomar un pedido, pero los pedidos que ya la usaron la conservan.
 */
export async function cambiarActivaZona(
  _prev: ResultadoZona,
  formData: FormData,
): Promise<ResultadoZona> {
  const session = await auth();
  if (!session) {
    return { estado: 'error', errores: { form: 'Tenés que iniciar sesión.' } };
  }
  // Las zonas de envío (y su costo) son solo del administrador (decisión D2).
  if (session.user?.rol !== 'admin') {
    return { estado: 'error', errores: { form: 'Solo un administrador puede gestionar zonas.' } };
  }

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) {
    return { estado: 'error', errores: { form: 'Zona inválida.' } };
  }
  if (!(await actualizarZona(id, { activa: formData.get('activa') === '1' }))) {
    return { estado: 'error', errores: { form: 'No se encontró la zona.' } };
  }

  revalidatePath('/admin/zonas');
  revalidatePath('/menu');
  return { estado: 'ok' };
}

/**
 * Baja de zona. Verifica la sesión y bloquea si la zona tiene pedidos asociados
 * (ver `borrarZona`): en ese caso se avisa en vez de romper el histórico.
 */
export async function eliminarZona(
  _prev: ResultadoZona,
  formData: FormData,
): Promise<ResultadoZona> {
  const session = await auth();
  if (!session) {
    return { estado: 'error', errores: { form: 'Tenés que iniciar sesión.' } };
  }
  // Las zonas de envío (y su costo) son solo del administrador (decisión D2).
  if (session.user?.rol !== 'admin') {
    return { estado: 'error', errores: { form: 'Solo un administrador puede gestionar zonas.' } };
  }

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id)) {
    return { estado: 'error', errores: { form: 'Zona inválida.' } };
  }

  const resultado = await borrarZona(id);
  if (!resultado.ok) {
    return {
      estado: 'error',
      errores: {
        form: 'No se puede borrar: la zona tiene pedidos asociados. Desactivala en vez de borrarla.',
      },
    };
  }

  revalidatePath('/admin/zonas');
  revalidatePath('/menu');
  return { estado: 'ok' };
}
