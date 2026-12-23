'use server';

import { auth } from '@/auth';
import { precioCorto } from '@/lib/dinero';
import { armarPedido } from '@/lib/pedidos/armado';
import { pedidoInputSchema } from '@/lib/validaciones/pedido';

// Sin DB todavía (VO-1): valida el pedido y calcula el total EN EL SERVIDOR
// (nunca se confía en el total del cliente), pero no persiste ni imprime.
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
 * Cierra el pedido tomado en el admin. TODO (VO-1): `auth()`, buscar el costo de
 * envío real por `zonaEnvioId` (no confiar en el cliente), persistir pedido +
 * detalles e imprimir los tickets (VO-11).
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

  const session = await auth();
  const esAdmin = session?.user?.rol === 'admin';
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

  // Stub: el costo de envío real lo resolverá el servidor por zona en VO-1. Por
  // ahora se toma el que calculó la UI (solo para mostrar el total validado).
  const costoEnvioCentavos = entregaDomicilio ? Number(formData.get('costoEnvioCentavos') ?? 0) || 0 : 0;
  const armado = armarPedido(parsed.data.lineas, costoEnvioCentavos, {
    descuentoCentavos: parsed.data.descuentoCentavos,
    recargoCentavos: parsed.data.recargoCentavos,
  });

  return {
    estado: 'pendiente',
    mensaje: `Pedido validado: ${parsed.data.lineas.length} ítem(s), total ${precioCorto(
      armado.totalCentavos,
    )}. Se guardará e imprimirá cuando se conecte la base (VO-1).`,
  };
}

/**
 * Guarda los cambios de un pedido existente (VO-10). Misma validación que
 * `cerrarPedido`, con el `pedidoId`. TODO (VO-1): `auth()`, re-leer el pedido de
 * la base y verificar que `puedeEditar(estado)` (no editar uno ya entregado o
 * cancelado), recalcular el envío real por zona y persistir pedido + detalles.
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

  const session = await auth();
  const esAdmin = session?.user?.rol === 'admin';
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

  const costoEnvioCentavos = entregaDomicilio ? Number(formData.get('costoEnvioCentavos') ?? 0) || 0 : 0;
  const armado = armarPedido(parsed.data.lineas, costoEnvioCentavos, {
    descuentoCentavos: parsed.data.descuentoCentavos,
    recargoCentavos: parsed.data.recargoCentavos,
  });

  return {
    estado: 'pendiente',
    mensaje: `Cambios validados para el pedido #${id}: ${parsed.data.lineas.length} ítem(s), total ${precioCorto(
      armado.totalCentavos,
    )}. Se guardará cuando se conecte la base (VO-1).`,
  };
}
