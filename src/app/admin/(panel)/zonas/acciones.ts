'use server';

import { pesosACentavos } from '@/lib/dinero';
import { zonaInputSchema } from '@/lib/validaciones/zona';

// Resultado de guardar una zona. Sin DB todavía (VO-1): la acción VALIDA el input
// pero NO persiste; devuelve `pendiente` para que la UI avise con claridad en vez
// de simular que guardó. La baja real también se habilita con VO-1.
export type ResultadoZona =
  | { estado: 'inicial' }
  | { estado: 'pendiente'; mensaje: string }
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
 * Alta/edición de zona de envío. Valida con el schema de dominio
 * (src/lib/validaciones/zona.ts). TODO (VO-1): con la capa de datos, verificar
 * `auth()` y hacer el insert/update real + revalidatePath('/admin/zonas').
 */
export async function guardarZona(
  _prev: ResultadoZona,
  formData: FormData,
): Promise<ResultadoZona> {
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

  // Sin DB: no se persiste. La conexión real a la base es VO-1.
  return {
    estado: 'pendiente',
    mensaje: 'La zona se validó correctamente. Se guardará cuando se conecte la base (VO-1).',
  };
}
