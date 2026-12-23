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
  const rubroIdRaw = String(formData.get('rubroId') ?? '').trim();
  const rubroId = rubroIdRaw ? Number(rubroIdRaw) : null;

  const parsed = productoInputSchema.safeParse({
    nombre: String(formData.get('nombre') ?? ''),
    descripcion: descripcion || undefined,
    rubroId,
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

/**
 * Aumento de precio a todos los productos de un rubro (VO-6). Valida el input;
 * el cálculo por producto es `aplicarAumento` (src/lib/precios). Stub hasta VO-1:
 * no persiste. TODO (VO-1): `auth()` + update masivo del rubro.
 */
export async function aplicarAumentoARubro(
  _prev: ResultadoProducto,
  formData: FormData,
): Promise<ResultadoProducto> {
  const rubro = String(formData.get('rubro') ?? '').trim();
  const tipo = String(formData.get('tipo') ?? '');
  const valorRaw = String(formData.get('valor') ?? '').trim();

  if (!rubro) {
    return { estado: 'error', errores: { rubro: 'Elegí un rubro.' } };
  }
  if (tipo !== 'porcentaje' && tipo !== 'monto') {
    return { estado: 'error', errores: { tipo: 'Tipo de aumento inválido.' } };
  }

  let valorNumero: number;
  try {
    valorNumero = tipo === 'monto' ? pesosACentavos(valorRaw) : Number(valorRaw.replace(',', '.'));
  } catch {
    return { estado: 'error', errores: { valor: 'Ingresá un valor válido.' } };
  }
  if (!Number.isFinite(valorNumero) || valorNumero <= 0) {
    return { estado: 'error', errores: { valor: 'El valor debe ser mayor a cero.' } };
  }

  const detalle = tipo === 'porcentaje' ? `+${valorRaw}%` : `+$${valorRaw}`;
  return {
    estado: 'pendiente',
    mensaje: `Se aplicaría ${detalle} a los productos de ${rubro}. Se guardará cuando se conecte la base (VO-1).`,
  };
}
