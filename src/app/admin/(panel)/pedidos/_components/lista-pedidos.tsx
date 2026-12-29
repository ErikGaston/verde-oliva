'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { precioCorto } from '@/lib/dinero';
import type { EstadoPedido } from '@/lib/pedidos/estado';
import type { PedidoConDetalles } from '@/lib/db/pedidos';
import { ESTADO_BADGE, ESTADO_LABEL, horaCorta, ORIGEN_LABEL, textoEntrega } from '../_presentacion';
import { AvisoSonoro } from './aviso-sonoro';
import { useColaAlDia } from './use-cola-al-dia';

type FiltroEstado = 'todos' | EstadoPedido;
type FiltroEntrega = 'todos' | 'envio' | 'retira';
type FiltroOrigen = 'todos' | PedidoConDetalles['origen'];

const COLS = 'grid-cols-[64px_72px_minmax(0,1fr)_150px_96px_108px_120px_40px]';

const ESTADOS: { valor: FiltroEstado; label: string }[] = [
  { valor: 'todos', label: 'Todos' },
  { valor: 'en_preparacion', label: 'En prep.' },
  { valor: 'listo', label: 'Listo' },
  { valor: 'en_camino', label: 'En camino' },
  { valor: 'entregado', label: 'Entregado' },
  { valor: 'cancelado', label: 'Cancelado' },
];

const ORIGENES: { valor: FiltroOrigen; label: string }[] = [
  { valor: 'todos', label: 'Origen: todos' },
  { valor: 'whatsapp', label: 'WhatsApp' },
  { valor: 'mostrador', label: 'Mostrador' },
  { valor: 'telefono', label: 'Teléfono' },
];

function nombreMostrado(p: PedidoConDetalles): string {
  return p.clienteNombre ?? 'Mostrador';
}

export function ListaPedidos({
  pedidos,
  fecha,
  firma,
}: {
  pedidos: PedidoConDetalles[];
  fecha: string;
  // Estado de la cola al leerla: con esto se sabe si después cambió algo.
  firma: string;
}) {
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState<FiltroEstado>('todos');
  const [entrega, setEntrega] = useState<FiltroEntrega>('todos');
  const [origen, setOrigen] = useState<FiltroOrigen>('todos');

  const ids = useMemo(() => pedidos.map((p) => p.id), [pedidos]);
  const conectado = useColaAlDia(ids, firma);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase().replace(/^#/, '');
    return pedidos.filter((p) => {
      if (estado !== 'todos' && p.estado !== estado) return false;
      if (entrega === 'envio' && !p.entregaDomicilio) return false;
      if (entrega === 'retira' && p.entregaDomicilio) return false;
      if (origen !== 'todos' && p.origen !== origen) return false;
      if (q) {
        const enCliente = nombreMostrado(p).toLowerCase().includes(q);
        const enNumero = String(p.id).includes(q);
        if (!enCliente && !enNumero) return false;
      }
      return true;
    });
  }, [pedidos, busqueda, estado, entrega, origen]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-end justify-between px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pb-3 celular:pt-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Pedidos</h1>
          <p className="text-[14px] text-muted">
            {fecha ? `${fecha} · ` : ''}
            {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}
          </p>
          {conectado ? null : (
            <p role="status" className="text-[13px] font-semibold text-terra">
              Sin conexión: la lista puede estar desactualizada.
            </p>
          )}
        </div>
        <div className="flex items-center gap-2.5 celular:grid celular:grid-cols-2">
          <AvisoSonoro />
          <Link
            href="/admin/pedidos/nuevo"
            className="flex h-12 items-center gap-2 rounded-xl bg-olive-600 px-5 font-display text-[15px] font-bold text-cream celular:justify-center celular:px-2 celular:whitespace-nowrap"
          >
            <span className="text-[20px] leading-none">+</span> Nuevo pedido
          </Link>
        </div>
      </header>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2.5 px-7 pb-3 celular:flex-col celular:flex-nowrap celular:items-stretch celular:px-4">
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por cliente o #…"
          className="h-11 w-[280px] rounded-xl border border-line bg-surface px-4 text-[15px] outline-none placeholder:text-muted focus:border-olive-400 celular:w-full celular:text-[16px]"
        />
        <div className="no-sb flex gap-1 rounded-xl border border-line bg-surface p-1 text-[13px] font-semibold celular:overflow-x-auto">
          {ESTADOS.map((e) => (
            <button
              key={e.valor}
              type="button"
              onClick={() => setEstado(e.valor)}
              className={`h-9 rounded-lg px-3.5 celular:h-10 celular:shrink-0 celular:whitespace-nowrap ${
                estado === e.valor ? 'bg-olive-700 text-cream' : 'text-muted'
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>
        {/* En celular, entrega y origen comparten una tira que se desliza. */}
        <div className="no-sb contents celular:-mx-4 celular:flex celular:gap-2 celular:overflow-x-auto celular:px-4">
          <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 text-[13px] font-semibold celular:shrink-0">
            {(['todos', 'envio', 'retira'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setEntrega(v)}
                className={`h-9 rounded-lg px-3.5 celular:h-10 celular:shrink-0 celular:whitespace-nowrap ${
                  entrega === v ? 'bg-olive-700 text-cream' : 'text-muted'
                }`}
              >
                {v === 'todos' ? 'Todas' : v === 'envio' ? 'Envío' : 'Retira'}
              </button>
            ))}
          </div>
          <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 text-[13px] font-semibold celular:shrink-0">
            {ORIGENES.map((o) => (
              <button
                key={o.valor}
                type="button"
                onClick={() => setOrigen(o.valor)}
                className={`h-9 rounded-lg px-3.5 celular:h-10 celular:shrink-0 celular:whitespace-nowrap ${
                  origen === o.valor ? 'bg-olive-700 text-cream' : 'text-muted'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="flex-1 overflow-y-auto px-7 pb-6 celular:px-4">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div
            className={`grid ${COLS} gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted celular:hidden`}
          >
            <span>#</span>
            <span>Hora</span>
            <span>Cliente</span>
            <span>Entrega</span>
            <span>Origen</span>
            <span>Total</span>
            <span>Estado</span>
            <span />
          </div>

          {filtrados.length === 0 ? (
            <p className="px-5 py-10 text-center text-[14px] text-muted">
              No hay pedidos para este filtro.
            </p>
          ) : (
            filtrados.map((p) => (
              <Link
                key={p.id}
                href={`/admin/pedidos/${p.id}`}
                className={`grid ${COLS} items-center gap-2 border-b border-line px-5 py-3 text-[14px] last:border-b-0 hover:bg-cream celular:grid-cols-[minmax(0,1fr)_auto] celular:gap-x-3 celular:gap-y-1 celular:px-4`}
              >
                <span className="contents celular:flex celular:items-baseline celular:gap-2">
                  <span className="font-bold">#{p.id}</span>
                  <span className="text-muted">{horaCorta(p.creadoEn)}</span>
                </span>
                <span className="truncate celular:col-start-1 celular:row-start-2 celular:whitespace-normal">
                  {nombreMostrado(p)}
                  {p.clienteTelefono ? (
                    <span className="text-muted"> · {p.clienteTelefono}</span>
                  ) : null}
                </span>
                <span className="contents celular:col-span-2 celular:row-start-3 celular:flex celular:items-baseline celular:justify-between celular:gap-3">
                  <span className="truncate text-muted celular:text-[13px]">
                    {textoEntrega(p)}
                  </span>
                  <span className="text-[12px] text-muted celular:shrink-0">{ORIGEN_LABEL[p.origen]}</span>
                </span>
                <span className="font-semibold celular:col-start-2 celular:row-start-2 celular:text-right">
                  {precioCorto(p.totalCentavos)}
                </span>
                <span className="celular:col-start-2 celular:row-start-1 celular:text-right">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-bold ${ESTADO_BADGE[p.estado]}`}
                  >
                    {ESTADO_LABEL[p.estado]}
                  </span>
                </span>
                <span className="text-right text-muted celular:hidden">›</span>
              </Link>
            ))
          )}
        </div>
        <p className="mt-3 text-center text-[12.5px] text-muted">
          {filtrados.length === pedidos.length
            ? `${pedidos.length} ${pedidos.length === 1 ? 'pedido' : 'pedidos'} · tocá uno para ver el detalle`
            : `Mostrando ${filtrados.length} de ${pedidos.length} · tocá uno para ver el detalle`}
        </p>
      </div>
    </div>
  );
}
