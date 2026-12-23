'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { precioCorto } from '@/lib/dinero';
import type { EstadoPedido } from '@/lib/pedidos/estado';
import { horaCorta, type PedidoMuestra, zonaMuestraPorId } from '../_datos-muestra';
import { ESTADO_BADGE, ESTADO_LABEL, ORIGEN_LABEL } from '../_presentacion';
import { AvisoSonoro } from './aviso-sonoro';

type FiltroEstado = 'todos' | EstadoPedido;
type FiltroEntrega = 'todos' | 'envio' | 'retira';
type FiltroOrigen = 'todos' | PedidoMuestra['origen'];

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

function nombreMostrado(p: PedidoMuestra): string {
  return p.clienteNombre ?? 'Mostrador';
}

export function ListaPedidos({ pedidos, fecha }: { pedidos: PedidoMuestra[]; fecha: string }) {
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState<FiltroEstado>('todos');
  const [entrega, setEntrega] = useState<FiltroEntrega>('todos');
  const [origen, setOrigen] = useState<FiltroOrigen>('todos');

  const ids = useMemo(() => pedidos.map((p) => p.id), [pedidos]);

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
      <header className="flex items-end justify-between px-7 pb-4 pt-6">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Pedidos</h1>
          <p className="text-[14px] text-muted">
            {fecha} · {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <AvisoSonoro ids={ids} />
          <Link
            href="/admin/pedidos/nuevo"
            className="flex h-12 items-center gap-2 rounded-xl bg-olive-600 px-5 font-display text-[15px] font-bold text-cream"
          >
            <span className="text-[20px] leading-none">+</span> Nuevo pedido
          </Link>
        </div>
      </header>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2.5 px-7 pb-3">
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por cliente o #…"
          className="h-11 w-[280px] rounded-xl border border-line bg-surface px-4 text-[15px] outline-none placeholder:text-muted focus:border-olive-400"
        />
        <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 text-[13px] font-semibold">
          {ESTADOS.map((e) => (
            <button
              key={e.valor}
              type="button"
              onClick={() => setEstado(e.valor)}
              className={`h-9 rounded-lg px-3.5 ${
                estado === e.valor ? 'bg-olive-700 text-cream' : 'text-muted'
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 text-[13px] font-semibold">
          {(['todos', 'envio', 'retira'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setEntrega(v)}
              className={`h-9 rounded-lg px-3.5 ${
                entrega === v ? 'bg-olive-700 text-cream' : 'text-muted'
              }`}
            >
              {v === 'todos' ? 'Todas' : v === 'envio' ? 'Envío' : 'Retira'}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 text-[13px] font-semibold">
          {ORIGENES.map((o) => (
            <button
              key={o.valor}
              type="button"
              onClick={() => setOrigen(o.valor)}
              className={`h-9 rounded-lg px-3.5 ${
                origen === o.valor ? 'bg-olive-700 text-cream' : 'text-muted'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla */}
      <div className="flex-1 overflow-y-auto px-7 pb-6">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div
            className={`grid ${COLS} gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted`}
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
            filtrados.map((p) => {
              const zona = zonaMuestraPorId(p.zonaEnvioId);
              return (
                <Link
                  key={p.id}
                  href={`/admin/pedidos/${p.id}`}
                  className={`grid ${COLS} items-center gap-2 border-b border-line px-5 py-3 text-[14px] last:border-b-0 hover:bg-cream`}
                >
                  <span className="font-bold">#{p.id}</span>
                  <span className="text-muted">{horaCorta(p.creadoEn)}</span>
                  <span className="truncate">
                    {nombreMostrado(p)}
                    {p.clienteTelefono ? (
                      <span className="text-muted"> · {p.clienteTelefono}</span>
                    ) : null}
                  </span>
                  <span className="truncate text-muted">
                    {p.entregaDomicilio ? `Envío · ${zona?.nombre ?? '—'}` : 'Retira'}
                  </span>
                  <span className="text-[12px] text-muted">{ORIGEN_LABEL[p.origen]}</span>
                  <span className="font-semibold">{precioCorto(p.totalCentavos)}</span>
                  <span>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-bold ${ESTADO_BADGE[p.estado]}`}
                    >
                      {ESTADO_LABEL[p.estado]}
                    </span>
                  </span>
                  <span className="text-right text-muted">›</span>
                </Link>
              );
            })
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
