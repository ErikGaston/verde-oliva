'use server';

import { pesosACentavos } from '@/lib/dinero';
import { configLocalInputSchema } from '@/lib/validaciones/config';

// Resultado de guardar la configuración. Sin DB todavía (VO-1): la acción VALIDA
// el input pero NO persiste; devuelve `pendiente` para que la UI avise con
// claridad en vez de simular que guardó.
export type ResultadoConfig =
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
 * Guardar la configuración del local. Valida con el schema de dominio
 * (src/lib/validaciones/config.ts). TODO (VO-1): con la capa de datos, verificar
 * `auth()` y persistir la fila única + revalidar la cara pública (que hoy lee
 * src/lib/config-local.ts).
 */
export async function guardarConfig(
  _prev: ResultadoConfig,
  formData: FormData,
): Promise<ResultadoConfig> {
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

  // Sin DB: no se persiste. La conexión real a la base es VO-1.
  return {
    estado: 'pendiente',
    mensaje: 'La configuración se validó correctamente. Se guardará cuando se conecte la base (VO-1).',
  };
}
