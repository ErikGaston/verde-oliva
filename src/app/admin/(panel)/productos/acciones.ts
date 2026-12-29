'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { pesosACentavos } from '@/lib/dinero';
import {
  actualizarProducto,
  aumentarPreciosDeRubro,
  borrarProducto,
  crearProducto,
  moverProducto,
} from '@/lib/db/productos';
import type { Aumento } from '@/lib/precios/aumento';
import { productoInputSchema } from '@/lib/validaciones/producto';

// Resultado de las acciones de producto. En el alta/baja/edición la acción
// redirige al listado en éxito (no hay estado que mostrar) y solo vuelve con
// `error` para pintar los mensajes por campo. `aplicado` lo usa el aumento por
// rubro (VO-6), que no redirige: se queda en la pantalla mostrando cuántos
// productos subieron.
export type ResultadoProducto =
  | { estado: 'inicial' }
  | { estado: 'aplicado'; mensaje: string }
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

// El catálogo (productos, precios, aumentos por rubro) es SOLO del administrador
// (decisión D2): un operador no da de alta/baja ni cambia precios.
const NO_ADMIN: ResultadoProducto = {
  estado: 'error',
  errores: { form: 'Solo un administrador puede gestionar productos.' },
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
  if (session.user.rol !== 'admin') return NO_ADMIN;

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
  if (session.user.rol !== 'admin') return NO_ADMIN;

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return { estado: 'error', errores: { form: 'Producto inválido.' } };
  }

  await borrarProducto(id);
  revalidarProductos();
  redirect('/admin/productos');
}

/**
 * Mueve un producto un lugar dentro de su rubro (el orden de la carta, VO-21).
 * Devuelve el mensaje de error, o null si se guardó.
 */
export async function ordenarProducto(
  id: number,
  direccion: 'subir' | 'bajar',
): Promise<string | null> {
  const session = await auth();
  if (!session?.user) return 'Se cerró la sesión. Iniciá sesión de nuevo.';
  if (session.user.rol !== 'admin') return 'Solo un administrador puede gestionar productos.';

  // Los argumentos de una Server Action los puede mandar cualquiera: se validan.
  if (!Number.isInteger(id) || id <= 0 || (direccion !== 'subir' && direccion !== 'bajar')) {
    return 'Producto inválido.';
  }
  if (!(await moverProducto(id, direccion))) return 'Ese producto ya no existe.';
  revalidarProductos();
  return null;
}

/**
 * Aumento de precio a todos los productos de un rubro (VO-6). `auth()` dentro de
 * la acción (compila a un endpoint POST sin la sesión de la página). Valida el
 * input, arma el `Aumento` y persiste el update masivo; el cálculo por producto
 * lo hace el dominio puro `aplicarAumento`. No redirige: vuelve con el resumen.
 */
export async function aplicarAumentoARubro(
  _prev: ResultadoProducto,
  formData: FormData,
): Promise<ResultadoProducto> {
  const session = await auth();
  if (!session?.user) return SIN_SESION;
  if (session.user.rol !== 'admin') return NO_ADMIN;

  const rubroIdRaw = String(formData.get('rubroId') ?? '').trim();
  const rubroId = rubroIdRaw ? Number(rubroIdRaw) : NaN;
  if (!Number.isInteger(rubroId) || rubroId <= 0) {
    return { estado: 'error', errores: { rubro: 'Elegí un rubro.' } };
  }

  const tipo = String(formData.get('tipo') ?? '');
  if (tipo !== 'porcentaje' && tipo !== 'monto') {
    return { estado: 'error', errores: { tipo: 'Tipo de aumento inválido.' } };
  }

  const valorRaw = String(formData.get('valor') ?? '').trim();
  let valorNumero: number;
  try {
    valorNumero = tipo === 'monto' ? pesosACentavos(valorRaw) : Number(valorRaw.replace(',', '.'));
  } catch {
    return { estado: 'error', errores: { valor: 'Ingresá un valor válido.' } };
  }
  if (!Number.isFinite(valorNumero) || valorNumero <= 0) {
    return { estado: 'error', errores: { valor: 'El valor debe ser mayor a cero.' } };
  }

  const aumento: Aumento =
    tipo === 'monto'
      ? { tipo: 'monto', montoCentavos: valorNumero }
      : { tipo: 'porcentaje', porcentaje: valorNumero };

  const cantidad = await aumentarPreciosDeRubro(rubroId, aumento);

  revalidarProductos();
  revalidatePath('/admin/productos/aumento');

  const detalle = tipo === 'porcentaje' ? `+${valorRaw}%` : `+$${valorRaw}`;
  return {
    estado: 'aplicado',
    mensaje:
      cantidad === 0
        ? 'Ese rubro no tiene productos para actualizar.'
        : `Listo: ${detalle} aplicado a ${cantidad} ${cantidad === 1 ? 'producto' : 'productos'}. Los precios ya quedaron actualizados.`,
  };
}
