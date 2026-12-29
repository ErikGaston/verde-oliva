'use client';

import { useActionState, useState } from 'react';
import {
  type EstadoPedido,
  esEstadoFinal,
  puedeAvanzar,
  puedeCancelar,
  siguienteEstado,
} from '@/lib/pedidos/estado';
import {
  cambiarEstadoPedido,
  cancelarPedido,
  eliminarPedido,
  type ResultadoAccion,
} from '../acciones';
import { ESTADO_LABEL_LARGO } from '../_presentacion';

const INICIAL: ResultadoAccion = { estado: 'inicial' };

export function AccionesPedido({
  pedidoId,
  estado,
  esEnvio,
  esAdmin,
}: {
  pedidoId: number;
  estado: EstadoPedido;
  esEnvio: boolean;
  esAdmin: boolean;
}) {
  const [avanceRes, avanzarAccion, avanzando] = useActionState(cambiarEstadoPedido, INICIAL);
  const [cancelRes, cancelarAccion, cancelando] = useActionState(cancelarPedido, INICIAL);
  const [delRes, eliminarAccion, eliminando] = useActionState(eliminarPedido, INICIAL);
  const [confCancel, setConfCancel] = useState(false);
  const [confDel, setConfDel] = useState(false);
  // Qué acción se disparó última, para mostrar su resultado (y no el de otra).
  const [ultima, setUltima] = useState<'avance' | 'cancel' | 'del' | null>(null);

  const proximo = siguienteEstado(estado, esEnvio);
  const final = esEstadoFinal(estado);
  const res =
    ultima === 'avance' ? avanceRes : ultima === 'cancel' ? cancelRes : ultima === 'del' ? delRes : INICIAL;

  return (
    <div className="space-y-3">
      {/* Avanzar estado: la acción de hora pico */}
      {puedeAvanzar(estado, esEnvio) && proximo ? (
        <form action={avanzarAccion}>
          <input type="hidden" name="pedidoId" value={pedidoId} readOnly />
          <input type="hidden" name="estadoActual" value={estado} readOnly />
          <input type="hidden" name="nuevoEstado" value={proximo} readOnly />
          <input type="hidden" name="entregaDomicilio" value={esEnvio ? '1' : ''} readOnly />
          <button
            type="submit"
            disabled={avanzando}
            onClick={() => setUltima('avance')}
            className="flex h-16 w-full items-center justify-center gap-2.5 rounded-2xl bg-olive-600 font-display text-[18px] font-bold text-cream active:scale-[.99] disabled:opacity-50"
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
            {avanzando ? 'Guardando…' : `Marcar ${ESTADO_LABEL_LARGO[proximo].toLowerCase()}`}
          </button>
        </form>
      ) : null}

      {/* Cancelar: baja normal mientras no esté entregado/cancelado */}
      {puedeCancelar(estado) ? (
        confCancel ? (
          <form action={cancelarAccion} className="flex items-center gap-2">
            <input type="hidden" name="pedidoId" value={pedidoId} readOnly />
            <input type="hidden" name="estadoActual" value={estado} readOnly />
            <span className="flex-1 text-[13px] font-semibold text-muted">¿Cancelar el pedido?</span>
            <button
              type="button"
              onClick={() => setConfCancel(false)}
              className="h-10 rounded-xl border border-line bg-surface px-3 text-[13.5px] font-semibold text-muted celular:h-11 celular:px-4"
            >
              No
            </button>
            <button
              type="submit"
              disabled={cancelando}
              onClick={() => setUltima('cancel')}
              className="h-10 rounded-xl bg-terra px-4 text-[13.5px] font-bold text-cream celular:h-11 celular:whitespace-nowrap disabled:opacity-50"
            >
              {cancelando ? 'Cancelando…' : 'Sí, cancelar'}
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setConfCancel(true)}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface text-[14.5px] font-semibold text-terra active:scale-[.99]"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="m15 9-6 6M9 9l6 6" />
            </svg>
            Cancelar pedido
          </button>
        )
      ) : null}

      {/* Mensaje de resultado (stub: no persiste hasta VO-1) */}
      {res && res.estado === 'ok' ? (
        <p role="status" className="rounded-xl border border-olive-200 bg-olive-50 px-3 py-2 text-[13px] text-olive-700">
          {res.mensaje}
        </p>
      ) : null}
      {res && res.estado === 'error' ? (
        <p role="alert" className="rounded-xl bg-terra/10 px-3 py-2 text-[13px] text-terra">
          {res.mensaje}
        </p>
      ) : null}

      {/* Eliminar: borrado real, solo error de carga, solo admin, solo pedidos finales */}
      {esAdmin && final ? (
        <div className="pt-1 text-center">
          {confDel ? (
            <form action={eliminarAccion} className="flex items-center justify-center gap-2 celular:flex-wrap">
              <input type="hidden" name="pedidoId" value={pedidoId} readOnly />
              <input type="hidden" name="estadoActual" value={estado} readOnly />
              <span className="text-[12.5px] font-semibold text-muted">¿Eliminar definitivamente?</span>
              <button
                type="button"
                onClick={() => setConfDel(false)}
                className="text-[12.5px] font-semibold text-muted underline celular:min-h-11 celular:px-3"
              >
                No
              </button>
              <button
                type="submit"
                disabled={eliminando}
                onClick={() => setUltima('del')}
                className="text-[12.5px] font-bold text-terra underline celular:min-h-11 celular:px-3 disabled:opacity-50"
              >
                {eliminando ? 'Eliminando…' : 'Sí, eliminar'}
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setConfDel(true)}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted/70 hover:text-terra celular:min-h-11"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13" />
              </svg>
              Eliminar pedido · solo error de carga (admin)
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
