'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import {
  actualizarEstado,
  borrarPedido,
  marcarCancelado,
  obtenerEstadoPedido,
  obtenerUsuarioIdPorEmail,
} from '@/lib/db/pedidos';
import { estadoPedido } from '@/lib/db/schema';
import {
  type EstadoPedido,
  esEstadoFinal,
  puedeCancelar,
  puedeTransicionar,
} from '@/lib/pedidos/estado';
import { ESTADO_LABEL_LARGO } from './_presentacion';

// Cambios de estado del pedido (VO-10). Cada acción verifica la sesión y re-lee el
// estado real de la base (no se confía en el estado que manda el cliente) antes de
// validar la transición con la máquina de estados (lógica pura) y persistir.
export type ResultadoAccion =
  | { estado: 'inicial' }
  | { estado: 'ok'; mensaje: string }
  | { estado: 'error'; mensaje: string };

function leerEstado(formData: FormData, campo: string): EstadoPedido | null {
  const v = String(formData.get(campo) ?? '');
  return (estadoPedido.enumValues as readonly string[]).includes(v) ? (v as EstadoPedido) : null;
}

function leerId(formData: FormData): number | null {
  const n = Number(formData.get('pedidoId'));
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** Avanza el pedido al siguiente estado del ciclo (en_preparacion → listo → entregado). */
export async function cambiarEstadoPedido(
  _prev: ResultadoAccion,
  formData: FormData,
): Promise<ResultadoAccion> {
  const session = await auth();
  if (!session?.user) {
    return { estado: 'error', mensaje: 'Tenés que iniciar sesión.' };
  }

  const id = leerId(formData);
  const nuevo = leerEstado(formData, 'nuevoEstado');
  if (id === null || nuevo === null) {
    return { estado: 'error', mensaje: 'No se pudo leer el pedido.' };
  }

  // Estado y tipo de entrega reales desde la base. En "listo" la transición
  // depende de si es envío (va a en_camino) o retira (va directo a entregado).
  const actual = await obtenerEstadoPedido(id);
  if (!actual) {
    return { estado: 'error', mensaje: 'El pedido no existe.' };
  }
  if (!puedeTransicionar(actual.estado, nuevo, actual.entregaDomicilio)) {
    return { estado: 'error', mensaje: 'Esa transición de estado no es válida.' };
  }

  // Sella el timestamp de la transición (listo_en/en_camino_en/entregado_en).
  await actualizarEstado(id, nuevo);
  revalidatePath('/admin/pedidos');
  revalidatePath(`/admin/pedidos/${id}`);
  return {
    estado: 'ok',
    mensaje: `Pedido #${id} marcado "${ESTADO_LABEL_LARGO[nuevo]}".`,
  };
}

/** Cancela el pedido mientras no esté entregado ni ya cancelado. */
export async function cancelarPedido(
  _prev: ResultadoAccion,
  formData: FormData,
): Promise<ResultadoAccion> {
  const session = await auth();
  if (!session?.user) {
    return { estado: 'error', mensaje: 'Tenés que iniciar sesión.' };
  }

  const id = leerId(formData);
  if (id === null) {
    return { estado: 'error', mensaje: 'No se pudo leer el pedido.' };
  }

  const actual = await obtenerEstadoPedido(id);
  if (!actual) {
    return { estado: 'error', mensaje: 'El pedido no existe.' };
  }
  if (!puedeCancelar(actual.estado)) {
    return { estado: 'error', mensaje: 'Este pedido ya no se puede cancelar.' };
  }

  // Quién cancela (`cancelado_por`, VO-25): el usuario de la sesión, por email.
  const canceladoPor = session.user.email
    ? await obtenerUsuarioIdPorEmail(session.user.email)
    : null;
  await marcarCancelado(id, canceladoPor);
  revalidatePath('/admin/pedidos');
  revalidatePath(`/admin/pedidos/${id}`);
  const porQuien = session.user.name ? ` por ${session.user.name}` : '';
  return { estado: 'ok', mensaje: `Pedido #${id} cancelado${porQuien}.` };
}

/**
 * Borrado real del pedido: solo para corregir un error de carga, solo rol admin.
 * El rol se verifica en el servidor (no alcanza con esconder el botón).
 */
export async function eliminarPedido(
  _prev: ResultadoAccion,
  formData: FormData,
): Promise<ResultadoAccion> {
  const session = await auth();
  if (session?.user?.rol !== 'admin') {
    return { estado: 'error', mensaje: 'Solo un administrador puede eliminar un pedido.' };
  }

  const id = leerId(formData);
  if (id === null) {
    return { estado: 'error', mensaje: 'No se pudo leer el pedido.' };
  }

  const actual = await obtenerEstadoPedido(id);
  if (!actual) {
    return { estado: 'error', mensaje: 'El pedido no existe.' };
  }
  // Un pedido no final (en preparación / listo / en camino) se cancela, no se
  // elimina: el borrado es solo para un error de carga.
  if (!esEstadoFinal(actual.estado)) {
    return {
      estado: 'error',
      mensaje: 'Cancelá el pedido en vez de eliminarlo; el borrado es solo para un error de carga.',
    };
  }

  await borrarPedido(id);
  revalidatePath('/admin/pedidos');
  // El pedido ya no existe: se vuelve a la lista.
  redirect('/admin/pedidos');
}
