'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import {
  actualizarPedido,
  crearPedido,
  obtenerEstadoPedido,
  obtenerUsuarioIdPorEmail,
} from '@/lib/db/pedidos';
import { puedeEditar } from '@/lib/pedidos/estado';
import { pedidoInputSchema } from '@/lib/validaciones/pedido';

// El alta (`cerrarPedido`) persiste el pedido (VO-8). La edición (`editarPedido`)
// sigue en stub hasta VO-10. En ambos el total se calcula EN EL SERVIDOR (nunca se
// confía en el total ni en el costo de envío que manda el cliente).
export type ResultadoPedido =
  | { estado: 'inicial' }
  | { estado: 'pendiente'; mensaje: string }
  | { estado: 'error'; errores: Record<string, string>; mensaje: string };

function erroresPorCampo(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const issue of issues) {
    const campo = String(issue.path[0] ?? 'form');
    if (!errores[campo]) errores[campo] = issue.message;
  }
  return errores;
}

function texto(formData: FormData, campo: string): string | undefined {
  const v = String(formData.get(campo) ?? '').trim();
  return v === '' ? undefined : v;
}

function entero(formData: FormData, campo: string): number {
  return Number(formData.get(campo) ?? 0) || 0;
}

// Lee los campos de pago (VO-24). El ajuste (descuento/recargo) es SOLO admin:
// si el usuario no es admin, se ignora lo que mande el cliente (no se confía).
function leerPago(formData: FormData, esAdmin: boolean) {
  const pagaConRaw = String(formData.get('pagaConCentavos') ?? '');
  return {
    formaPago: formData.get('formaPago'),
    pagaConCentavos: pagaConRaw ? Number(pagaConRaw) : undefined,
    descuentoCentavos: esAdmin ? entero(formData, 'descuentoCentavos') : 0,
    recargoCentavos: esAdmin ? entero(formData, 'recargoCentavos') : 0,
  };
}

/**
 * Cierra el pedido tomado en el admin (VO-8): valida, persiste pedido + detalles +
 * adicionales (el costo de envío y el total se calculan en el servidor) y redirige
 * al detalle, desde donde se imprime (VO-11). El responsable (`usuario_id`) lo
 * persiste VO-25.
 */
export async function cerrarPedido(
  _prev: ResultadoPedido,
  formData: FormData,
): Promise<ResultadoPedido> {
  let lineas: unknown;
  try {
    lineas = JSON.parse(String(formData.get('lineas') ?? '[]'));
  } catch {
    return { estado: 'error', errores: { lineas: 'No se pudo leer el pedido.' }, mensaje: 'Revisá el pedido.' };
  }

  // Guarda de sesión: una Server Action es un endpoint POST global, invocable
  // desde cualquier ruta (el proxy solo cubre /admin). Sin esto, un actor sin
  // login podría crear pedidos. Esconder el link no alcanza.
  const session = await auth();
  if (!session?.user) {
    return {
      estado: 'error',
      errores: { form: 'Se cerró la sesión. Iniciá sesión de nuevo.' },
      mensaje: 'Iniciá sesión de nuevo.',
    };
  }
  const esAdmin = session.user.rol === 'admin';
  const entregaDomicilio = formData.get('entregaDomicilio') === '1';
  const zonaRaw = String(formData.get('zonaEnvioId') ?? '');

  const parsed = pedidoInputSchema.safeParse({
    origen: formData.get('origen'),
    clienteNombre: texto(formData, 'clienteNombre'),
    clienteTelefono: texto(formData, 'clienteTelefono'),
    entregaDomicilio,
    direccion: texto(formData, 'direccion'),
    zonaEnvioId: zonaRaw ? Number(zonaRaw) : undefined,
    notas: texto(formData, 'notas'),
    lineas,
    ...leerPago(formData, esAdmin),
  });

  if (!parsed.success) {
    return {
      estado: 'error',
      errores: erroresPorCampo(parsed.error.issues),
      mensaje: 'Faltan datos para cerrar el pedido.',
    };
  }

  // Responsable del pedido (VO-25): el usuario de la sesión, resuelto por email.
  const usuarioId = session?.user?.email
    ? await obtenerUsuarioIdPorEmail(session.user.email)
    : null;

  let id: number;
  try {
    id = await crearPedido(parsed.data, usuarioId);
  } catch {
    return {
      estado: 'error',
      errores: { form: 'No se pudo guardar el pedido. Revisá la zona de envío e intentá de nuevo.' },
      mensaje: 'No se pudo guardar el pedido.',
    };
  }

  // La cola se revalida para que el pedido nuevo aparezca al volver a la lista.
  revalidatePath('/admin/pedidos');
  // Al detalle del pedido guardado, donde se imprimen las dos copias (VO-11). El
  // ?confirmado=1 dispara el "¡Gracias!" en el visor al cliente (VO-34).
  redirect(`/admin/pedidos/${id}?confirmado=1`);
}

/**
 * Guarda los cambios de un pedido existente (VO-10): re-lee el estado real de la
 * base (no edita uno ya entregado/cancelado, ni confía en el estado del cliente),
 * recalcula el envío y el total en el servidor, reemplaza las líneas y redirige al
 * detalle.
 */
export async function editarPedido(
  _prev: ResultadoPedido,
  formData: FormData,
): Promise<ResultadoPedido> {
  const id = Number(formData.get('pedidoId'));
  if (!Number.isInteger(id) || id <= 0) {
    return { estado: 'error', errores: { form: 'Pedido inválido.' }, mensaje: 'No se pudo leer el pedido.' };
  }

  let lineas: unknown;
  try {
    lineas = JSON.parse(String(formData.get('lineas') ?? '[]'));
  } catch {
    return { estado: 'error', errores: { lineas: 'No se pudo leer el pedido.' }, mensaje: 'Revisá el pedido.' };
  }

  // Guarda de sesión (igual que en cerrarPedido): sin login no se edita nada.
  const session = await auth();
  if (!session?.user) {
    return {
      estado: 'error',
      errores: { form: 'Se cerró la sesión. Iniciá sesión de nuevo.' },
      mensaje: 'Iniciá sesión de nuevo.',
    };
  }
  const esAdmin = session.user.rol === 'admin';
  const entregaDomicilio = formData.get('entregaDomicilio') === '1';
  const zonaRaw = String(formData.get('zonaEnvioId') ?? '');

  const parsed = pedidoInputSchema.safeParse({
    origen: formData.get('origen'),
    clienteNombre: texto(formData, 'clienteNombre'),
    clienteTelefono: texto(formData, 'clienteTelefono'),
    entregaDomicilio,
    direccion: texto(formData, 'direccion'),
    zonaEnvioId: zonaRaw ? Number(zonaRaw) : undefined,
    notas: texto(formData, 'notas'),
    lineas,
    ...leerPago(formData, esAdmin),
  });

  if (!parsed.success) {
    return {
      estado: 'error',
      errores: erroresPorCampo(parsed.error.issues),
      mensaje: 'Faltan datos para guardar los cambios.',
    };
  }

  // Estado real del pedido: no se edita uno ya entregado o cancelado (regla de
  // estado.ts), y no se confía en el estado que venga del cliente.
  const actual = await obtenerEstadoPedido(id);
  if (!actual) {
    return { estado: 'error', errores: { form: 'El pedido no existe.' }, mensaje: 'No se encontró el pedido.' };
  }
  if (!puedeEditar(actual.estado)) {
    return {
      estado: 'error',
      errores: { form: 'El pedido ya no se puede editar (está entregado o cancelado).' },
      mensaje: 'El pedido ya no se puede editar.',
    };
  }

  try {
    await actualizarPedido(id, parsed.data);
  } catch {
    return {
      estado: 'error',
      errores: { form: 'No se pudieron guardar los cambios. Revisá la zona de envío e intentá de nuevo.' },
      mensaje: 'No se pudieron guardar los cambios.',
    };
  }

  revalidatePath('/admin/pedidos');
  revalidatePath(`/admin/pedidos/${id}`);
  // Editar no es una venta nueva: no dispara el "¡Gracias!" del visor (VO-34).
  redirect(`/admin/pedidos/${id}`);
}
