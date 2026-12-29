'use server';

import { revalidatePath } from 'next/cache';
import { actualizarAdicional, borrarAdicional, crearAdicional } from '@/lib/db/adicionales';
import { pesosACentavos } from '@/lib/dinero';
import { errorSiNoEsAdmin } from '@/lib/solo-admin';
import { adicionalInputSchema } from '@/lib/validaciones/adicional';

// ABM de adicionales (VO-27). Cada acción verifica sesión + rol admin adentro.
export type ResultadoAdicional =
  | { estado: 'inicial' }
  | { estado: 'ok' }
  | { estado: 'error'; errores: Record<string, string> };

const error = (errores: Record<string, string>): ResultadoAdicional => ({ estado: 'error', errores });
const NO_EXISTE = 'Ese adicional ya no existe. Actualizá la página.';

// Los adicionales se ofrecen en el menú público y al tomar un pedido.
function guardado(): ResultadoAdicional {
  revalidatePath('/admin/adicionales');
  revalidatePath('/admin/pedidos/nuevo');
  revalidatePath('/menu');
  return { estado: 'ok' };
}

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

/** Alta (sin `id`) o edición de nombre y precio (con `id`). */
export async function guardarAdicional(
  _prev: ResultadoAdicional,
  formData: FormData,
): Promise<ResultadoAdicional> {
  const sinPermiso = await errorSiNoEsAdmin();
  if (sinPermiso) return error({ form: sinPermiso });

  const idRaw = String(formData.get('id') ?? '').trim();
  const id = idRaw === '' ? null : Number(idRaw);
  if (id !== null && (!Number.isInteger(id) || id <= 0)) return error({ form: NO_EXISTE });

  const precioRaw = String(formData.get('precio') ?? '').trim();
  let precioCentavos: number;
  try {
    if (precioRaw === '') throw new Error('Precio vacío');
    precioCentavos = pesosACentavos(precioRaw);
  } catch {
    return error({ precioCentavos: 'Ingresá un precio válido.' });
  }

  const parsed = adicionalInputSchema.safeParse({
    nombre: String(formData.get('nombre') ?? ''),
    precioCentavos,
  });
  if (!parsed.success) return error(erroresPorCampo(parsed.error.issues));

  if (id === null) {
    await crearAdicional(parsed.data);
  } else {
    // Editar no toca `activo`: eso se cambia con el interruptor de la lista.
    const { nombre } = parsed.data;
    if (!(await actualizarAdicional(id, { nombre, precioCentavos }))) return error({ form: NO_EXISTE });
  }
  return guardado();
}

/** Activa o desactiva: un adicional inactivo no se ofrece, pero no se pierde. */
export async function cambiarActivoAdicional(
  id: number,
  activo: boolean,
): Promise<ResultadoAdicional> {
  const sinPermiso = await errorSiNoEsAdmin();
  if (sinPermiso) return error({ form: sinPermiso });

  if (!Number.isInteger(id) || typeof activo !== 'boolean') return error({ form: NO_EXISTE });
  if (!(await actualizarAdicional(id, { activo }))) return error({ form: NO_EXISTE });
  return guardado();
}

export async function eliminarAdicional(id: number): Promise<ResultadoAdicional> {
  const sinPermiso = await errorSiNoEsAdmin();
  if (sinPermiso) return error({ form: sinPermiso });

  if (!Number.isInteger(id)) return error({ form: NO_EXISTE });
  const resultado = await borrarAdicional(id);
  if (!resultado.ok) {
    return error({
      form: 'No se puede borrar: lo tiene un pedido que todavía no se entregó. Desactivalo por ahora.',
    });
  }
  return guardado();
}
