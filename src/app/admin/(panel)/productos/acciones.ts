'use server';

import { pesosACentavos } from '@/lib/dinero';
import { productoInputSchema } from '@/lib/validaciones/producto';

// Resultado de guardar/eliminar. Sin DB todavía (VO-1): las acciones VALIDAN el
// input pero NO persisten; devuelven `pendiente` para que la UI avise con
// claridad en vez de simular que guardó.
export type ResultadoProducto =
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
 * Alta/edición de producto. Valida con el schema de dominio. TODO (VO-1): cuando
 * exista la capa de datos, verificar `auth()` y hacer el insert/update real.
 */
export async function guardarProducto(
  _prev: ResultadoProducto,
  formData: FormData,
): Promise<ResultadoProducto> {
  const precioRaw = String(formData.get('precio') ?? '').trim();
  let precioCentavos: number;
  try {
    precioCentavos = pesosACentavos(precioRaw);
  } catch {
    return { estado: 'error', errores: { precio: 'Ingresá un precio válido.' } };
  }

  const descripcion = String(formData.get('descripcion') ?? '').trim();
  const categoria = String(formData.get('categoria') ?? '').trim();

  const parsed = productoInputSchema.safeParse({
    nombre: String(formData.get('nombre') ?? ''),
    descripcion: descripcion || undefined,
    categoria: categoria || undefined,
    precioCentavos,
    disponible: formData.get('disponible') === 'on',
  });

  if (!parsed.success) {
    return { estado: 'error', errores: erroresPorCampo(parsed.error.issues) };
  }

  // Sin DB: no se persiste. La conexión real a la base es VO-1.
  return {
    estado: 'pendiente',
    mensaje: 'El producto se validó correctamente. Se guardará cuando se conecte la base (VO-1).',
  };
}

/**
 * Baja de producto. Stub hasta VO-1 (sin DB no se elimina nada). TODO (VO-1):
 * verificar `auth()` y borrar el producto `id` de la base.
 */
export async function eliminarProducto(
  _prev: ResultadoProducto,
  formData: FormData,
): Promise<ResultadoProducto> {
  const id = String(formData.get('id') ?? 'desconocido');
  return {
    estado: 'pendiente',
    mensaje: `El producto #${id} se eliminará cuando se conecte la base (VO-1).`,
  };
}
