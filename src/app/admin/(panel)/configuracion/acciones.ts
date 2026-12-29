'use server';

import { revalidatePath } from 'next/cache';
import { guardarConfiguracion } from '@/lib/db/configuracion';
import { pesosACentavos } from '@/lib/dinero';
import { errorSiNoEsAdmin } from '@/lib/solo-admin';
import { configLocalInputSchema } from '@/lib/validaciones/config';

// Resultado de guardar la configuración. Los errores van por campo.
export type ResultadoConfig =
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
 * Guardar la configuración del local (VO-22/23). Verifica sesión + rol admin acá
 * adentro, valida con el schema de dominio y guarda la fila única.
 */
export async function guardarConfig(
  _prev: ResultadoConfig,
  formData: FormData,
): Promise<ResultadoConfig> {
  const sinPermiso = await errorSiNoEsAdmin();
  if (sinPermiso) return { estado: 'error', errores: { form: sinPermiso } };

  const minimoRaw = String(formData.get('minimo') ?? '').trim();
  let minimoPedidoCentavos: number;
  try {
    minimoPedidoCentavos = pesosACentavos(minimoRaw || '0');
  } catch {
    return { estado: 'error', errores: { minimoPedidoCentavos: 'Ingresá un mínimo válido.' } };
  }

  // Los horarios llegan como JSON (7 arrays de tramos en minutos) desde el editor
  // cliente (VO-23). Si el JSON está roto, es un error de la pantalla, no del operador.
  let horarios: unknown;
  try {
    horarios = JSON.parse(String(formData.get('horarios') ?? '[]'));
  } catch {
    return { estado: 'error', errores: { horarios: 'No se pudieron leer los horarios.' } };
  }

  const parsed = configLocalInputSchema.safeParse({
    nombre: String(formData.get('nombre') ?? ''),
    direccion: String(formData.get('direccion') ?? ''),
    // Normalizo: el operador puede escribir "+54 9 351 555-0100".
    whatsapp: String(formData.get('whatsapp') ?? '').replace(/[\s()+-]/g, ''),
    minimoPedidoCentavos,
    cerradoHoy: formData.get('cerradoHoy') === 'on',
    horarios,
  });

  if (!parsed.success) {
    return { estado: 'error', errores: erroresPorCampo(parsed.error.issues) };
  }

  await guardarConfiguracion(parsed.data);

  // La usan la landing, el menú, el inicio del admin y los tickets.
  revalidatePath('/');
  revalidatePath('/menu');
  revalidatePath('/admin', 'layout');
  return { estado: 'ok' };
}
