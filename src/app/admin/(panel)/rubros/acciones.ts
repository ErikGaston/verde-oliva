'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { esDuplicado } from '@/lib/db/errores';
import { actualizarRubro, borrarRubro, crearRubro, existeRubro, moverRubro } from '@/lib/db/rubros';
import { errorSiNoEsAdmin } from '@/lib/solo-admin';
import { rubroInputSchema } from '@/lib/validaciones/rubro';

// ABM de rubros (VO-21). Cada acción verifica sesión + rol adentro y valida lo que
// llega: los argumentos de una Server Action los puede mandar cualquiera.
export type ResultadoRubro = { ok: true } | { ok: false; error: string };

const idSchema = z.number().int().positive();
const direccionSchema = z.enum(['subir', 'bajar']);

const DUPLICADO = 'Ya existe un rubro con ese nombre.';
const NO_EXISTE = 'Ese rubro ya no existe. Actualizá la página.';
const error = (mensaje: string): ResultadoRubro => ({ ok: false, error: mensaje });

// El orden, el nombre y el activo de los rubros se ven en productos, en las solapas
// para tomar pedidos y en el menú público.
function guardado(): ResultadoRubro {
  revalidatePath('/admin/rubros');
  revalidatePath('/admin/productos');
  revalidatePath('/menu');
  return { ok: true };
}

export async function agregarRubro(nombre: string): Promise<ResultadoRubro> {
  const sinPermiso = await errorSiNoEsAdmin();
  if (sinPermiso) return error(sinPermiso);

  const parsed = rubroInputSchema.safeParse({ nombre });
  if (!parsed.success) return error(parsed.error.issues[0].message);
  if (await existeRubro(parsed.data.nombre)) return error(DUPLICADO);

  try {
    await crearRubro(parsed.data.nombre);
  } catch (e) {
    if (esDuplicado(e)) return error(DUPLICADO);
    throw e;
  }
  return guardado();
}

export async function renombrarRubro(id: number, nombre: string): Promise<ResultadoRubro> {
  const sinPermiso = await errorSiNoEsAdmin();
  if (sinPermiso) return error(sinPermiso);

  if (!idSchema.safeParse(id).success) return error(NO_EXISTE);
  const parsed = rubroInputSchema.safeParse({ nombre });
  if (!parsed.success) return error(parsed.error.issues[0].message);
  if (await existeRubro(parsed.data.nombre, id)) return error(DUPLICADO);

  try {
    if (!(await actualizarRubro(id, { nombre: parsed.data.nombre }))) return error(NO_EXISTE);
  } catch (e) {
    if (esDuplicado(e)) return error(DUPLICADO);
    throw e;
  }
  return guardado();
}

export async function cambiarActivoRubro(id: number, activo: boolean): Promise<ResultadoRubro> {
  const sinPermiso = await errorSiNoEsAdmin();
  if (sinPermiso) return error(sinPermiso);

  if (!idSchema.safeParse(id).success || typeof activo !== 'boolean') return error(NO_EXISTE);
  if (!(await actualizarRubro(id, { activo }))) return error(NO_EXISTE);
  return guardado();
}

export async function ordenarRubro(
  id: number,
  direccion: 'subir' | 'bajar',
): Promise<ResultadoRubro> {
  const sinPermiso = await errorSiNoEsAdmin();
  if (sinPermiso) return error(sinPermiso);

  if (!idSchema.safeParse(id).success || !direccionSchema.safeParse(direccion).success) {
    return error(NO_EXISTE);
  }
  await moverRubro(id, direccion);
  return guardado();
}

export async function eliminarRubro(id: number): Promise<ResultadoRubro> {
  const sinPermiso = await errorSiNoEsAdmin();
  if (sinPermiso) return error(sinPermiso);

  if (!idSchema.safeParse(id).success) return error(NO_EXISTE);
  const resultado = await borrarRubro(id);
  if (!resultado.ok) {
    return error('No se puede borrar: el rubro tiene productos. Desactivalo en vez de borrarlo.');
  }
  return guardado();
}
