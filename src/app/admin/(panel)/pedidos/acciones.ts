'use server';

import { auth } from '@/auth';
import { estadoPedido } from '@/lib/db/schema';
import {
  type EstadoPedido,
  esEstadoFinal,
  puedeCancelar,
  puedeTransicionar,
} from '@/lib/pedidos/estado';
import { ESTADO_LABEL_LARGO } from './_presentacion';

// Sin DB todavía (VO-1): se valida la transición con la máquina de estados (lógica
// pura), pero no se persiste. TODO (VO-1): `auth()` (rol), re-leer el pedido de la
// base (no confiar en el estado que manda el cliente), persistir el cambio y los
// timestamps por transición (VO-25), e imprimir cuando corresponda (VO-11).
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
  const id = leerId(formData);
  const actual = leerEstado(formData, 'estadoActual');
  const nuevo = leerEstado(formData, 'nuevoEstado');
  // En "listo" la transición depende de si es envío (va a en_camino) o retira
  // (va directo a entregado). Ver src/lib/pedidos/estado.ts (VO-25).
  const esEnvio = formData.get('entregaDomicilio') === '1';

  if (id === null || actual === null || nuevo === null) {
    return { estado: 'error', mensaje: 'No se pudo leer el pedido.' };
  }
  if (!puedeTransicionar(actual, nuevo, esEnvio)) {
    return { estado: 'error', mensaje: 'Esa transición de estado no es válida.' };
  }

  // TODO (VO-1): sellar el timestamp de la transición (listo_en/en_camino_en/
  // entregado_en) al persistir el cambio de estado.
  return {
    estado: 'ok',
    mensaje: `Pedido #${id} marcado "${ESTADO_LABEL_LARGO[nuevo]}". Se guardará al conectar la base (VO-1).`,
  };
}

/** Cancela el pedido mientras no esté entregado ni ya cancelado. */
export async function cancelarPedido(
  _prev: ResultadoAccion,
  formData: FormData,
): Promise<ResultadoAccion> {
  const id = leerId(formData);
  const actual = leerEstado(formData, 'estadoActual');

  if (id === null || actual === null) {
    return { estado: 'error', mensaje: 'No se pudo leer el pedido.' };
  }
  if (!puedeCancelar(actual)) {
    return { estado: 'error', mensaje: 'Este pedido ya no se puede cancelar.' };
  }

  // Quién cancela (VO-25): se registra como `cancelado_por`. TODO (VO-1): guardar
  // el usuario_id de la sesión y el timestamp `cancelado_en` al persistir.
  const session = await auth();
  const porQuien = session?.user?.name ? ` por ${session.user.name}` : '';

  return {
    estado: 'ok',
    mensaje: `Pedido #${id} cancelado${porQuien}. Se guardará al conectar la base (VO-1).`,
  };
}

/**
 * Borrado real del pedido: solo para corregir un error de carga, solo rol admin.
 * TODO (VO-1): `auth()` y verificar rol admin en el servidor (no alcanza con
 * esconder el botón).
 */
export async function eliminarPedido(
  _prev: ResultadoAccion,
  formData: FormData,
): Promise<ResultadoAccion> {
  const id = leerId(formData);
  const actual = leerEstado(formData, 'estadoActual');

  if (id === null || actual === null) {
    return { estado: 'error', mensaje: 'No se pudo leer el pedido.' };
  }
  // Un pedido no final (en preparación / listo) se cancela, no se elimina: el
  // borrado es solo para un error de carga.
  if (!esEstadoFinal(actual)) {
    return { estado: 'error', mensaje: 'Cancelá el pedido en vez de eliminarlo; el borrado es solo para un error de carga.' };
  }

  return {
    estado: 'ok',
    mensaje: `Pedido #${id} eliminado. Se aplicará al conectar la base (VO-1).`,
  };
}
