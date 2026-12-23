'use server';

import { pesosACentavos } from '@/lib/dinero';
import { adicionalInputSchema } from '@/lib/validaciones/adicional';

// Resultado de guardar un adicional. Sin DB todavía (VO-1): la acción VALIDA el
// input pero NO persiste; devuelve `pendiente` para que la UI avise con claridad
// en vez de simular que guardó. La baja real también se habilita con VO-1.
export type ResultadoAdicional =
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
 * Alta/edición de un adicional del catálogo. Valida con el schema de dominio
 * (src/lib/validaciones/adicional.ts). TODO (VO-1): con la capa de datos,
 * verificar `auth()` y hacer el insert/update real + revalidatePath('/admin/adicionales').
 */
export async function guardarAdicional(
  _prev: ResultadoAdicional,
  formData: FormData,
): Promise<ResultadoAdicional> {
  const precioRaw = String(formData.get('precio') ?? '').trim();
  let precioCentavos: number;
  try {
    precioCentavos = pesosACentavos(precioRaw || '0');
  } catch {
    return { estado: 'error', errores: { precioCentavos: 'Ingresá un precio válido.' } };
  }

  const parsed = adicionalInputSchema.safeParse({
    nombre: String(formData.get('nombre') ?? ''),
    precioCentavos,
    activo: true,
  });

  if (!parsed.success) {
    return { estado: 'error', errores: erroresPorCampo(parsed.error.issues) };
  }

  // Sin DB: no se persiste. La conexión real a la base es VO-1.
  return {
    estado: 'pendiente',
    mensaje:
      'El adicional se validó correctamente. Se guardará cuando se conecte la base (VO-1).',
  };
}
