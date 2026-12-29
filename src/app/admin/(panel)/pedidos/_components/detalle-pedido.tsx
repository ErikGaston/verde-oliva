import Link from 'next/link';
import { precioCorto } from '@/lib/dinero';
import { formatearFechaHoraCordoba } from '@/lib/fechas';
import type { PedidoArmado } from '@/lib/pedidos/armado';
import { type EstadoPedido, puedeEditar } from '@/lib/pedidos/estado';
import { armarComanda, armarComprobante, type DatosTicket } from '@/lib/pedidos/ticket';
import { calcularVuelto } from '@/lib/pedidos/vuelto';
import { telefonoLegible } from '@/lib/telefono';
import type { ConfiguracionLocal } from '@/lib/db/configuracion';
import type { PedidoConDetalles } from '@/lib/db/pedidos';
import {
  envioPedido,
  ESTADO_BADGE,
  ESTADO_LABEL_LARGO,
  FORMA_PAGO_LABEL,
  horaCorta,
  ORIGEN_LABEL,
  subtotalPedido,
  textoEntrega,
} from '../_presentacion';
import { AccionesPedido } from './acciones-pedido';
import { ImpresionTicket } from './impresion-ticket';

type Paso = { estado: EstadoPedido; label: string };
// El que retira saltea "En camino" (VO-25); el envío lo incluye.
const PASOS_RETIRA: Paso[] = [
  { estado: 'en_preparacion', label: 'En preparación' },
  { estado: 'listo', label: 'Listo' },
  { estado: 'entregado', label: 'Entregado' },
];
const PASOS_ENVIO: Paso[] = [
  { estado: 'en_preparacion', label: 'En preparación' },
  { estado: 'listo', label: 'Listo' },
  { estado: 'en_camino', label: 'En camino' },
  { estado: 'entregado', label: 'Entregado' },
];

export function DetallePedido({
  pedido,
  local,
  esAdmin,
}: {
  pedido: PedidoConDetalles;
  local: Pick<ConfiguracionLocal, 'nombre' | 'direccion' | 'whatsapp'>;
  esAdmin: boolean;
}) {
  const subtotal = subtotalPedido(pedido);
  const envio = envioPedido(pedido);
  const pasos = pedido.entregaDomicilio ? PASOS_ENVIO : PASOS_RETIRA;
  const pasoActual = pasos.findIndex((p) => p.estado === pedido.estado);
  const vuelto =
    pedido.formaPago === 'efectivo' && pedido.pagaConCentavos
      ? calcularVuelto(pedido.totalCentavos, pedido.pagaConCentavos)
      : 0;

  // Contenido de los tickets (VO-11): se arma con el módulo puro desde el pedido y
  // los datos del local. La impresión real (transporte + hardware) es VO-19.
  const pedidoArmado: PedidoArmado = {
    detalles: pedido.detalles.map((d) => ({
      nombreProducto: d.nombreProducto,
      cantidad: d.cantidad,
      precioUnitarioCentavos: d.precioUnitarioCentavos,
      subtotalCentavos: d.subtotalCentavos,
      adicionales: d.adicionales.map((a) => ({
        nombre: a.nombre,
        precioCentavos: a.precioCentavos,
      })),
    })),
    subtotalCentavos: subtotal,
    costoEnvioCentavos: envio,
    descuentoCentavos: pedido.descuentoCentavos,
    recargoCentavos: pedido.recargoCentavos,
    totalCentavos: pedido.totalCentavos,
  };
  const datosTicket: DatosTicket = {
    nombreLocal: local.nombre,
    direccionLocal: local.direccion,
    telefonoLocal: telefonoLegible(local.whatsapp),
    nroPedido: pedido.id,
    fecha: pedido.creadoEn,
    entrega: pedido.entregaDomicilio ? 'envio' : 'retira',
    clienteNombre: pedido.clienteNombre ?? undefined,
    clienteTelefono: pedido.clienteTelefono ?? undefined,
    direccionEntrega: pedido.direccion ?? undefined,
    notas: pedido.notas ?? undefined,
    formaPago: FORMA_PAGO_LABEL[pedido.formaPago],
    pagaConCentavos:
      pedido.formaPago === 'efectivo' ? (pedido.pagaConCentavos ?? undefined) : undefined,
  };
  const comanda = armarComanda(pedidoArmado, datosTicket);
  const comprobante = armarComprobante(pedidoArmado, datosTicket);

  // Hora en que el pedido alcanzó cada paso (VO-25), o null si todavía no.
  const horaDePaso = (estado: EstadoPedido): Date | null => {
    switch (estado) {
      case 'en_preparacion':
        return pedido.creadoEn;
      case 'listo':
        return pedido.listoEn;
      case 'en_camino':
        return pedido.enCaminoEn;
      case 'entregado':
        return pedido.entregadoEn;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center justify-between px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pb-3 celular:pt-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/pedidos"
            aria-label="Volver a pedidos"
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface text-[18px] celular:shrink-0 celular:self-start"
          >
            ‹
          </Link>
          <div>
            <div className="flex items-center gap-3 celular:flex-wrap celular:gap-y-1">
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
        <div className="flex items-center gap-2">
          <ImpresionTicket comanda={comanda} comprobante={comprobante} />
          {puedeEditar(pedido.estado) ? (
            <Link
              href={`/admin/pedidos/${pedido.id}/editar`}
              className="flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[14px] font-semibold celular:flex-1 celular:justify-center"
            >
              <svg className="h-5 w-5 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M12 20h9M16 4l4 4L8 20H4v-4L16 4Z" />
              </svg>
              Editar
            </Link>
          ) : null}
        </div>
      </header>

      <div className="grid flex-1 grid-cols-[1fr_360px] gap-5 overflow-y-auto px-7 pb-7 celular:grid-cols-1 celular:content-start celular:gap-4 celular:px-4 celular:pb-6">
        {/* Detalle del pedido */}
        <section className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
          <h2 className="mb-3 font-display text-[16px] font-bold tracking-tight">Detalle del pedido</h2>
          <div className="divide-y divide-line">
            {pedido.detalles.map((d, i) => (
              <div key={i} className="flex items-center justify-between py-3 celular:gap-3">
                <div className="flex items-center gap-3 celular:min-w-0">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-olive-100 text-[14px] font-bold text-olive-700 celular:shrink-0">
                    {d.cantidad}
                  </span>
                  <div>
                    <div className="text-[15px] font-semibold">{d.nombreProducto}</div>
                    <div className="text-[12.5px] text-muted">{precioCorto(d.precioUnitarioCentavos)} c/u</div>
                    {d.adicionales.length > 0 ? (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {d.adicionales.map((a, j) => (
                          <span
                            key={j}
                            className="rounded-full bg-olive-100 px-2 py-0.5 text-[11.5px] font-semibold text-olive-700"
                          >
                            + {a.nombre} {precioCorto(a.precioCentavos)}
                          </span>
                        ))}
                      </div>
                    ) : null}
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
                <span>{textoEntrega(pedido)}</span>
                <span>{precioCorto(envio)}</span>
              </div>
            ) : null}
            {pedido.descuentoCentavos > 0 ? (
              <div className="flex justify-between text-terra">
                <span>Descuento</span>
                <span>− {precioCorto(pedido.descuentoCentavos)}</span>
              </div>
            ) : null}
            {pedido.recargoCentavos > 0 ? (
              <div className="flex justify-between text-muted">
                <span>Recargo</span>
                <span>+ {precioCorto(pedido.recargoCentavos)}</span>
              </div>
            ) : null}
            <div className="flex items-center justify-between border-t border-line pt-2">
              <span className="font-display text-[16px] font-bold">Total</span>
              <span className="font-display text-[22px] font-extrabold">{precioCorto(pedido.totalCentavos)}</span>
            </div>
          </div>

          {/* Pago (VO-24): forma de pago y, si es efectivo con "paga con", el vuelto. */}
          <div className="mt-3 space-y-1 border-t border-line pt-3 text-[13.5px] text-muted">
            <div className="flex justify-between">
              <span>Forma de pago</span>
              <span className="font-semibold text-ink">{FORMA_PAGO_LABEL[pedido.formaPago]}</span>
            </div>
            {pedido.formaPago === 'efectivo' && pedido.pagaConCentavos ? (
              <>
                <div className="flex justify-between">
                  <span>Paga con</span>
                  <span>{precioCorto(pedido.pagaConCentavos)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Vuelto</span>
                  <span className="font-semibold text-olive-700">{precioCorto(vuelto)}</span>
                </div>
              </>
            ) : null}
          </div>
        </section>

        {/* Cliente + estado */}
        <div className="space-y-5 celular:space-y-4">
          <section className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
            <h2 className="mb-3 font-display text-[16px] font-bold tracking-tight">Cliente</h2>
            <dl className="space-y-2.5 text-[14px]">
              <Dato label="Nombre" valor={pedido.clienteNombre ?? 'Mostrador'} />
              {pedido.clienteTelefono ? <Dato label="Teléfono" valor={pedido.clienteTelefono} /> : null}
              <Dato
                label="Entrega"
                valor={textoEntrega(pedido, 'Retira en el local')}
              />
              {pedido.entregaDomicilio && pedido.direccion ? (
                <Dato label="Dirección" valor={pedido.direccion} />
              ) : null}
            </dl>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
            <h2 className="mb-4 font-display text-[16px] font-bold tracking-tight">Estado del pedido</h2>

            {pedido.estado === 'cancelado' ? (
              <div className="mb-4 rounded-xl bg-terra/10 px-4 py-3 text-[14px] text-terra">
                <span className="font-semibold">
                  Pedido cancelado{pedido.canceladoEn ? ` · ${horaCorta(pedido.canceladoEn)}` : ''}
                </span>
                {pedido.canceladoPorNombre ? (
                  <span className="block text-[13px]">por {pedido.canceladoPorNombre}</span>
                ) : null}
              </div>
            ) : (
              <div className="mb-5 flex items-start">
                {pasos.map((paso, i) => {
                  const hecho = i <= pasoActual;
                  const hora = hecho ? horaDePaso(paso.estado) : null;
                  return (
                    <div
                      key={paso.estado}
                      className={`flex flex-1 items-start ${i === pasos.length - 1 ? 'celular:flex-none' : ''}`}
                    >
                      <div className="flex w-[72px] shrink-0 flex-col items-center celular:w-[62px]">
                        <div
                          className={`grid h-10 w-10 place-items-center rounded-full text-[15px] font-bold ${
                            hecho ? 'bg-olive-600 text-cream' : 'border-2 border-line bg-cream text-muted'
                          }`}
                        >
                          {i + 1}
                        </div>
                        <span
                          className={`mt-1.5 text-center text-[11.5px] font-semibold leading-tight celular:text-[10.5px] ${
                            hecho ? 'text-olive-700' : 'text-muted'
                          }`}
                        >
                          {paso.label}
                        </span>
                        <span className="mt-0.5 h-[14px] text-[10.5px] text-muted">
                          {hora ? horaCorta(hora) : ''}
                        </span>
                      </div>
                      {i < pasos.length - 1 ? (
                        <div className={`mt-[18px] h-[3px] flex-1 rounded ${i < pasoActual ? 'bg-olive-600' : 'bg-line'}`} />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}

            {pedido.responsable ? (
              <p className="mb-3 text-[13px] text-muted">
                Tomado por <span className="font-semibold text-ink">{pedido.responsable}</span>
              </p>
            ) : null}

            {/* Acciones del ciclo de vida (VO-10/VO-25): avanzar, cancelar, eliminar (admin) */}
            <AccionesPedido
              pedidoId={pedido.id}
              estado={pedido.estado}
              esEnvio={pedido.entregaDomicilio}
              esAdmin={esAdmin}
            />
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
