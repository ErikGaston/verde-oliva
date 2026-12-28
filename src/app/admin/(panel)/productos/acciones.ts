'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { pesosACentavos } from '@/lib/dinero';
import {
  actualizarProducto,
  borrarProducto,
  crearProducto,
} from '@/lib/db/productos';
import { productoInputSchema } from '@/lib/validaciones/producto';

// Resultado de las acciones de producto. En éxito la acción redirige al listado
// (no hay estado de éxito que mostrar); solo vuelve con `error` para pintar los
// mensajes por campo. `pendiente` lo usa todavía el aumento por rubro (VO-6),
// que no persiste hasta que se conecte su propia lógica.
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

// Un cambio en los productos se refleja en el listado del admin y en el menú
// público (que lee los productos reales).
function revalidarProductos(): void {
  revalidatePath('/admin/productos');
  revalidatePath('/menu');
}

const SIN_SESION: ResultadoProducto = {
  estado: 'error',
  errores: { form: 'Se cerró la sesión. Iniciá sesión de nuevo.' },
};

/**
 * Alta (sin `id`) o edición (con `id`) de producto. `auth()` va DENTRO de la
 * acción: una Server Action compila a un endpoint POST sin la sesión de la
 * página adjunta, así que esconder el botón no alcanza. En éxito redirige al
 * listado.
 */
export async function guardarProducto(
  _prev: ResultadoProducto,
  formData: FormData,
): Promise<ResultadoProducto> {
  const session = await auth();
  if (!session?.user) return SIN_SESION;

  const idRaw = String(formData.get('id') ?? '').trim();
  const id = idRaw ? Number(idRaw) : null;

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

  if (id !== null) {
    const actualizado = await actualizarProducto(id, parsed.data);
    if (!actualizado) {
      return { estado: 'error', errores: { form: 'No se encontró el producto.' } };
    }
  } else {
    await crearProducto(parsed.data);
  }

  revalidarProductos();
  redirect('/admin/productos');
}

/**
 * Baja de producto. `auth()` dentro de la acción; en éxito redirige al listado.
 */
export async function eliminarProducto(
  _prev: ResultadoProducto,
  formData: FormData,
): Promise<ResultadoProducto> {
  const session = await auth();
  if (!session?.user) return SIN_SESION;

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return { estado: 'error', errores: { form: 'Producto inválido.' } };
  }

  await borrarProducto(id);
  revalidarProductos();
  redirect('/admin/productos');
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
