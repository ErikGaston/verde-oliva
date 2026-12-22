import Link from 'next/link';
import { precioCorto } from '@/lib/dinero';
import { formatearFechaHoraCordoba } from '@/lib/fechas';
import type { EstadoPedido } from '@/lib/pedidos/estado';
import { puedeAvanzar, puedeCancelar, siguienteEstado } from '@/lib/pedidos/estado';
import {
  envioPedido,
  type PedidoMuestra,
  subtotalPedido,
  zonaMuestraPorId,
} from '../_datos-muestra';
import { ESTADO_BADGE, ESTADO_LABEL_LARGO, ORIGEN_LABEL } from '../_presentacion';

const PASOS: { estado: EstadoPedido; label: string }[] = [
  { estado: 'en_preparacion', label: 'En preparación' },
  { estado: 'listo', label: 'Listo' },
  { estado: 'entregado', label: 'Entregado' },
];

const ACCION_SIGUIENTE: Record<EstadoPedido, string> = {
  en_preparacion: 'Marcar listo',
  listo: 'Marcar entregado',
  entregado: '',
  cancelado: '',
};

export function DetallePedido({ pedido }: { pedido: PedidoMuestra }) {
  const subtotal = subtotalPedido(pedido);
  const envio = envioPedido(pedido);
  const zona = zonaMuestraPorId(pedido.zonaEnvioId);
  const pasoActual = PASOS.findIndex((p) => p.estado === pedido.estado);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center justify-between px-7 pb-4 pt-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/pedidos"
            aria-label="Volver a pedidos"
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface text-[18px]"
          >
            ‹
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-[26px] font-extrabold tracking-tight">
                Pedido #{pedido.id}
              </h1>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-[13px] font-bold ${ESTADO_BADGE[pedido.estado]}`}
              >
                {ESTADO_LABEL_LARGO[pedido.estado]}
              </span>
            </div>
            <p className="text-[13px] text-muted">
              {formatearFechaHoraCordoba(pedido.creadoEn)} · llegó por {ORIGEN_LABEL[pedido.origen]}
            </p>
          </div>
        </div>
      </header>

      <div className="grid flex-1 grid-cols-[1fr_360px] gap-5 overflow-y-auto px-7 pb-7">
        {/* Detalle del pedido */}
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-3 font-display text-[16px] font-bold tracking-tight">Detalle del pedido</h2>
          <div className="divide-y divide-line">
            {pedido.detalles.map((d, i) => (
              <div key={i} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-olive-100 text-[14px] font-bold text-olive-700">
                    {d.cantidad}
                  </span>
                  <div>
                    <div className="text-[15px] font-semibold">{d.nombreProducto}</div>
                    <div className="text-[12.5px] text-muted">{precioCorto(d.precioUnitarioCentavos)} c/u</div>
                  </div>
                </div>
                <div className="font-display text-[16px] font-bold">{precioCorto(d.subtotalCentavos)}</div>
              </div>
            ))}
          </div>

          {pedido.notas ? (
            <div className="mt-4 rounded-xl border border-line bg-cream p-3.5 text-[13.5px]">
              <span className="font-semibold text-muted">Aclaración:</span> {pedido.notas}
            </div>
          ) : null}

          <div className="mt-5 space-y-1.5 text-[14px]">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{precioCorto(subtotal)}</span>
            </div>
            {pedido.entregaDomicilio ? (
              <div className="flex justify-between text-muted">
                <span>Envío · {zona?.nombre ?? '—'}</span>
                <span>{precioCorto(envio)}</span>
              </div>
            ) : null}
            <div className="flex items-center justify-between border-t border-line pt-2">
              <span className="font-display text-[16px] font-bold">Total</span>
              <span className="font-display text-[22px] font-extrabold">{precioCorto(pedido.totalCentavos)}</span>
            </div>
          </div>
        </section>

        {/* Cliente + estado */}
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="mb-3 font-display text-[16px] font-bold tracking-tight">Cliente</h2>
            <dl className="space-y-2.5 text-[14px]">
              <Dato label="Nombre" valor={pedido.clienteNombre ?? 'Mostrador'} />
              {pedido.clienteTelefono ? <Dato label="Teléfono" valor={pedido.clienteTelefono} /> : null}
              <Dato
                label="Entrega"
                valor={pedido.entregaDomicilio ? `Envío · ${zona?.nombre ?? '—'}` : 'Retira en el local'}
              />
              {pedido.entregaDomicilio && pedido.direccion ? (
                <Dato label="Dirección" valor={pedido.direccion} />
              ) : null}
            </dl>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="mb-4 font-display text-[16px] font-bold tracking-tight">Estado del pedido</h2>

            {pedido.estado === 'cancelado' ? (
              <div className="rounded-xl bg-terra/10 px-4 py-3 text-[14px] font-semibold text-terra">
                Pedido cancelado
              </div>
            ) : (
              <div className="mb-5 flex items-start">
                {PASOS.map((paso, i) => {
                  const hecho = i <= pasoActual;
                  return (
                    <div key={paso.estado} className="flex flex-1 items-start">
                      <div className="flex w-[72px] shrink-0 flex-col items-center">
                        <div
                          className={`grid h-10 w-10 place-items-center rounded-full text-[15px] font-bold ${
                            hecho ? 'bg-olive-600 text-cream' : 'border-2 border-line bg-cream text-muted'
                          }`}
                        >
                          {i + 1}
                        </div>
                        <span
                          className={`mt-1.5 text-center text-[11.5px] font-semibold leading-tight ${
                            hecho ? 'text-olive-700' : 'text-muted'
                          }`}
                        >
                          {paso.label}
                        </span>
                      </div>
                      {i < PASOS.length - 1 ? (
                        <div className={`mt-[18px] h-[3px] flex-1 rounded ${i < pasoActual ? 'bg-olive-600' : 'bg-line'}`} />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Acciones: cambiar estado y cancelar son VO-10; reimprimir es VO-11 */}
            {puedeAvanzar(pedido.estado) && siguienteEstado(pedido.estado) ? (
              <button
                type="button"
                disabled
                className="flex h-16 w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-2xl bg-olive-600/40 font-display text-[18px] font-bold text-cream"
              >
                {ACCION_SIGUIENTE[pedido.estado]}
              </button>
            ) : null}
            {puedeCancelar(pedido.estado) ? (
              <button
                type="button"
                disabled
                className="mt-3 flex h-12 w-full cursor-not-allowed items-center justify-center rounded-xl border border-line bg-surface text-[14.5px] font-semibold text-terra/60"
              >
                Cancelar pedido
              </button>
            ) : null}
            <p className="mt-3 text-center text-[12px] text-muted">
              Cambiar estado y cancelar llegan en VO-10 · reimprimir en VO-11.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function Dato({ label, valor }: { label: string; valor: string }) {
  return (
    <div>
      <dt className="text-[12px] font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="font-semibold">{valor}</dd>
    </div>
  );
}
