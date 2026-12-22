'use client';

import { useMemo, useState, type ComponentProps } from 'react';
import { precioCorto } from '@/lib/dinero';
import { diaCordoba } from '@/lib/fechas';
import { cantidadVendidos, ticketPromedio, totalVendido } from '@/lib/reportes/ventas';
import type { PedidoReporteMuestra } from '../_datos-muestra';

type Preset = 'hoy' | 'mes' | 'pasado' | 'custom';

// "yyyy-mm-dd" → "dd/mm"
function corto(ymd: string): string {
  const [, m, d] = ymd.split('-');
  return `${d}/${m}`;
}

function hoyISO(): string {
  return diaCordoba(new Date());
}

function rangoMesActual(): { desde: string; hasta: string } {
  const hoy = hoyISO();
  const [y, m] = hoy.split('-');
  return { desde: `${y}-${m}-01`, hasta: hoy };
}

function rangoMesPasado(): { desde: string; hasta: string } {
  const [y, m] = hoyISO().split('-').map(Number);
  const anio = m === 1 ? y - 1 : y;
  const mes = m === 1 ? 12 : m - 1;
  const mm = String(mes).padStart(2, '0');
  const ultimo = new Date(anio, mes, 0).getDate(); // último día del mes `mes` (1-based)
  return { desde: `${anio}-${mm}-01`, hasta: `${anio}-${mm}-${String(ultimo).padStart(2, '0')}` };
}

function CalendarIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18M8 2v4M16 2v4" />
    </svg>
  );
}

function ExportIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
      <path d="M12 3v12M8 11l4 4 4-4M4 19h16" />
    </svg>
  );
}

export function PanelReportes({ pedidos }: { pedidos: PedidoReporteMuestra[] }) {
  const inicial = rangoMesActual();
  const [desde, setDesde] = useState(inicial.desde);
  const [hasta, setHasta] = useState(inicial.hasta);
  const [preset, setPreset] = useState<Preset>('mes');
  const [avisoExport, setAvisoExport] = useState(false);

  function aplicarPreset(p: Preset) {
    setPreset(p);
    if (p === 'hoy') {
      const h = hoyISO();
      setDesde(h);
      setHasta(h);
    } else if (p === 'mes') {
      const r = rangoMesActual();
      setDesde(r.desde);
      setHasta(r.hasta);
    } else if (p === 'pasado') {
      const r = rangoMesPasado();
      setDesde(r.desde);
      setHasta(r.hasta);
    }
  }

  const filtrados = useMemo(
    () => pedidos.filter((p) => {
      const d = diaCordoba(p.fecha);
      return d >= desde && d <= hasta;
    }),
    [pedidos, desde, hasta],
  );

  const total = totalVendido(filtrados);
  const cantidad = cantidadVendidos(filtrados);
  const ticket = ticketPromedio(filtrados);
  const noCancelados = useMemo(() => filtrados.filter((p) => p.estado !== 'cancelado'), [filtrados]);
  const envios = noCancelados.filter((p) => p.entregaDomicilio).length;
  const retiran = noCancelados.length - envios;

  // Ventas por día (solo no cancelados), ordenadas por fecha.
  const porDia = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of noCancelados) {
      const d = diaCordoba(p.fecha);
      map.set(d, (map.get(d) ?? 0) + p.totalCentavos);
    }
    return [...map.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  }, [noCancelados]);
  const maxDia = Math.max(1, ...porDia.map(([, v]) => v));

  const filas = useMemo(
    () => [...filtrados].sort((a, b) => b.fecha.getTime() - a.fecha.getTime()),
    [filtrados],
  );

  const presetBtn = (p: Preset, label: string) => (
    <button
      type="button"
      onClick={() => aplicarPreset(p)}
      className={`h-9 rounded-lg px-3.5 font-semibold ${
        preset === p ? 'bg-olive-700 text-cream' : 'text-muted hover:bg-cream'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Toolbar: rango + presets + exportar */}
      <div className="flex flex-wrap items-center gap-2.5 px-7 pb-4">
        <label className="flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-3.5">
          <CalendarIcon className="h-5 w-5 text-muted" />
          <span className="text-[14px] text-muted">Desde</span>
          <input
            type="date"
            value={desde}
            onChange={(e) => {
              setDesde(e.target.value);
              setPreset('custom');
            }}
            className="bg-transparent text-[15px] font-semibold outline-none"
          />
        </label>
        <span className="text-muted">—</span>
        <label className="flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-3.5">
          <CalendarIcon className="h-5 w-5 text-muted" />
          <span className="text-[14px] text-muted">Hasta</span>
          <input
            type="date"
            value={hasta}
            onChange={(e) => {
              setHasta(e.target.value);
              setPreset('custom');
            }}
            className="bg-transparent text-[15px] font-semibold outline-none"
          />
        </label>
        <div className="ml-1 flex gap-1 rounded-xl border border-line bg-surface p-1 text-[13px]">
          {presetBtn('hoy', 'Hoy')}
          {presetBtn('mes', 'Este mes')}
          {presetBtn('pasado', 'Mes pasado')}
        </div>
        <button
          type="button"
          onClick={() => setAvisoExport(true)}
          className="ml-auto flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[14px] font-semibold"
        >
          <ExportIcon className="h-5 w-5 text-muted" /> Exportar
        </button>
      </div>

      {avisoExport && (
        <p className="mx-7 mb-3 rounded-lg border border-line bg-surface px-4 py-2 text-[13px] text-muted">
          La exportación a Excel se habilita cuando se conecte la base (VO-1 / VO-28).
        </p>
      )}

      <div className="no-sb flex-1 overflow-y-auto px-7 pb-7">
        {/* Totales */}
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-olive-700 p-5 text-cream">
            <div className="text-[13px] font-semibold text-cream/70">Total vendido</div>
            <div className="mt-1 font-display text-[36px] font-extrabold tracking-tight">{precioCorto(total)}</div>
            <div className="mt-0.5 text-[12.5px] text-cream/60">{corto(desde)} al {corto(hasta)}</div>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="text-[13px] font-semibold text-muted">Pedidos</div>
            <div className="mt-1 font-display text-[36px] font-extrabold tracking-tight">{cantidad}</div>
            <div className="mt-0.5 text-[12.5px] text-muted">{envios} envío · {retiran} retiran</div>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="text-[13px] font-semibold text-muted">Ticket promedio</div>
            <div className="mt-1 font-display text-[36px] font-extrabold tracking-tight">{precioCorto(ticket)}</div>
            <div className="mt-0.5 text-[12.5px] text-muted">Por pedido</div>
          </div>
        </div>

        {noCancelados.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-line bg-surface p-10 text-center text-[15px] text-muted">
            No hubo ventas en este rango.
          </div>
        ) : (
          <>
            {/* Ventas por día */}
            <div className="mt-4 rounded-2xl border border-line bg-surface p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-[15px] font-bold tracking-tight">Ventas por día</h2>
                <span className="text-[12.5px] text-muted">por fecha</span>
              </div>
              <div className="flex h-32 items-end gap-2">
                {porDia.map(([dia, monto]) => (
                  <div key={dia} className="flex flex-1 flex-col items-center gap-1" title={`${corto(dia)}: ${precioCorto(monto)}`}>
                    <div
                      className="w-full rounded-t bg-olive-400"
                      style={{ height: `${Math.max(4, Math.round((monto / maxDia) * 100))}%` }}
                    />
                    <span className="text-[10px] text-muted">{dia.split('-')[2]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tabla de pedidos del período */}
            <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="grid grid-cols-[100px_90px_1fr_120px_130px] gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted">
                <span>Fecha</span>
                <span>#</span>
                <span>Cliente</span>
                <span>Entrega</span>
                <span className="text-right">Total</span>
              </div>
              {filas.map((p, i) => (
                <div
                  key={p.id}
                  className={`grid grid-cols-[100px_90px_1fr_120px_130px] items-center gap-2 px-5 py-2.5 text-[14px] ${
                    i < filas.length - 1 ? 'border-b border-line' : ''
                  } ${p.estado === 'cancelado' ? 'text-muted line-through' : ''}`}
                >
                  <span className="text-muted">{corto(diaCordoba(p.fecha))}</span>
                  <span className="font-bold">#{p.id}</span>
                  <span>{p.clienteNombre ?? 'Mostrador'}</span>
                  <span className="text-muted">{p.entregaDomicilio ? 'Envío' : 'Retira'}</span>
                  <span className="text-right font-display font-bold">{precioCorto(p.totalCentavos)}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
