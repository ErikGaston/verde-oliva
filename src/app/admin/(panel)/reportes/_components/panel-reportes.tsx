'use client';

import { useMemo, useState, type ComponentProps } from 'react';
import { precioCorto } from '@/lib/dinero';
import { diaCordoba, horaCordoba } from '@/lib/fechas';
import {
  cantidadVendidos,
  pedidosPorHora,
  porcentajeCancelados,
  ticketPromedio,
  topProductos,
  totalVendido,
  ventasPorOrigen,
  ventasPorRubro,
  ventasPorZona,
} from '@/lib/reportes/ventas';
import type { PedidoReporteMuestra } from '../_datos-muestra';

type Preset = 'hoy' | 'mes' | 'pasado' | 'custom';
type Dimension = 'rubro' | 'origen' | 'zona';

const ORIGEN_LABEL: Record<string, string> = {
  whatsapp: 'WhatsApp',
  mostrador: 'Mostrador',
  telefono: 'Teléfono',
};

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
  const [dim, setDim] = useState<Dimension>('rubro');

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
  const pctCancelados = porcentajeCancelados(filtrados);
  const cancelados = filtrados.length - noCancelados.length;

  // Top de productos (por cantidad) y horas pico (pedidos por hora del día).
  const top = useMemo(() => topProductos(filtrados, 5), [filtrados]);
  const maxTop = Math.max(1, ...top.map((p) => p.cantidad));
  const porHora = useMemo(() => pedidosPorHora(filtrados, horaCordoba), [filtrados]);
  const maxHora = Math.max(1, ...porHora.map((h) => h.cantidad));

  // Desglose por dimensión (rubro / origen / zona), con el origen ya etiquetado.
  const desglose = useMemo(() => {
    if (dim === 'origen') {
      return ventasPorOrigen(filtrados).map((g) => ({ ...g, clave: ORIGEN_LABEL[g.clave] ?? g.clave }));
    }
    if (dim === 'zona') return ventasPorZona(filtrados);
    return ventasPorRubro(filtrados);
  }, [filtrados, dim]);
  const totalDesglose = Math.max(1, desglose.reduce((acc, g) => acc + g.totalCentavos, 0));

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
      className={`h-9 rounded-lg px-3.5 font-semibold celular:h-10 celular:flex-1 celular:px-1 ${
        preset === p ? 'bg-olive-700 text-cream' : 'text-muted hover:bg-cream'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Toolbar: rango + presets + exportar */}
      <div className="flex flex-wrap items-center gap-2.5 px-7 pb-4 celular:grid celular:grid-cols-2 celular:px-4 celular:pb-3">
        <label className="flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-3.5 celular:h-auto celular:min-w-0 celular:flex-col celular:items-stretch celular:gap-0 celular:px-3 celular:py-2">
          <CalendarIcon className="h-5 w-5 text-muted celular:hidden" />
          <span className="text-[14px] text-muted celular:text-[12px]">Desde</span>
          <input
            type="date"
            value={desde}
            onChange={(e) => {
              setDesde(e.target.value);
              setPreset('custom');
            }}
            className="bg-transparent text-[15px] font-semibold outline-none celular:h-7 celular:w-full celular:min-w-0 celular:text-[16px]"
          />
        </label>
        <span className="text-muted celular:hidden">—</span>
        <label className="flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-3.5 celular:h-auto celular:min-w-0 celular:flex-col celular:items-stretch celular:gap-0 celular:px-3 celular:py-2">
          <CalendarIcon className="h-5 w-5 text-muted celular:hidden" />
          <span className="text-[14px] text-muted celular:text-[12px]">Hasta</span>
          <input
            type="date"
            value={hasta}
            onChange={(e) => {
              setHasta(e.target.value);
              setPreset('custom');
            }}
            className="bg-transparent text-[15px] font-semibold outline-none celular:h-7 celular:w-full celular:min-w-0 celular:text-[16px]"
          />
        </label>
        <div className="ml-1 flex gap-1 rounded-xl border border-line bg-surface p-1 text-[13px] celular:col-span-2 celular:ml-0">
          {presetBtn('hoy', 'Hoy')}
          {presetBtn('mes', 'Este mes')}
          {presetBtn('pasado', 'Mes pasado')}
        </div>
        <button
          type="button"
          onClick={() => setAvisoExport(true)}
          className="ml-auto flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[14px] font-semibold celular:col-span-2 celular:ml-0 celular:justify-center"
        >
          <ExportIcon className="h-5 w-5 text-muted" /> Exportar
        </button>
      </div>

      {avisoExport && (
        <p className="mx-7 mb-3 celular:mx-4 rounded-lg border border-line bg-surface px-4 py-2 text-[13px] text-muted">
          La exportación a Excel se habilita cuando se conecte la base (VO-1).
        </p>
      )}

      <div className="no-sb flex-1 overflow-y-auto px-7 pb-7 celular:px-4 celular:pb-6">
        {/* Totales */}
        <div className="grid grid-cols-4 gap-4 celular:grid-cols-2 celular:gap-3">
          <div className="rounded-2xl bg-olive-700 p-5 text-cream celular:col-span-2 celular:p-4">
            <div className="text-[13px] font-semibold text-cream/70">Total vendido</div>
            <div className="mt-1 font-display text-[36px] font-extrabold tracking-tight">{precioCorto(total)}</div>
            <div className="mt-0.5 text-[12.5px] text-cream/60">{corto(desde)} al {corto(hasta)}</div>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
            <div className="text-[13px] font-semibold text-muted">Pedidos</div>
            <div className="mt-1 font-display text-[36px] font-extrabold tracking-tight celular:text-[24px]">{cantidad}</div>
            <div className="mt-0.5 text-[12.5px] text-muted">{envios} envío · {retiran} retiran</div>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
            <div className="text-[13px] font-semibold text-muted">Ticket promedio</div>
            <div className="mt-1 font-display text-[36px] font-extrabold tracking-tight celular:text-[24px]">{precioCorto(ticket)}</div>
            <div className="mt-0.5 text-[12.5px] text-muted">Por pedido</div>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-5 celular:col-span-2 celular:p-4">
            <div className="text-[13px] font-semibold text-muted">Cancelados</div>
            <div className="mt-1 font-display text-[36px] font-extrabold tracking-tight celular:text-[24px]">{pctCancelados}%</div>
            <div className="mt-0.5 text-[12.5px] text-muted">{cancelados} de {filtrados.length} pedidos</div>
          </div>
        </div>

        {noCancelados.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-line bg-surface p-10 text-center text-[15px] text-muted">
            No hubo ventas en este rango.
          </div>
        ) : (
          <>
            {/* Ventas por día + Horas pico */}
            <div className="mt-4 grid grid-cols-2 gap-4 celular:grid-cols-1">
              <div className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-[15px] font-bold tracking-tight">Ventas por día</h2>
                  <span className="text-[12.5px] text-muted">por fecha</span>
                </div>
                <div className="no-sb flex h-32 items-end gap-2 celular:gap-1 celular:overflow-x-auto">
                  {porDia.map(([dia, monto]) => (
                    <div key={dia} className="flex h-full flex-1 flex-col items-center justify-end gap-1 celular:min-w-[18px]" title={`${corto(dia)}: ${precioCorto(monto)}`}>
                      <div
                        className="w-full rounded-t bg-olive-400"
                        style={{ height: `${Math.max(4, Math.round((monto / maxDia) * 100))}%` }}
                      />
                      <span className="text-[10px] text-muted">{dia.split('-')[2]}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-[15px] font-bold tracking-tight">Horas pico</h2>
                  <span className="text-[12.5px] text-muted">pedidos por hora</span>
                </div>
                <div className="no-sb flex h-32 items-end gap-2 celular:gap-1 celular:overflow-x-auto">
                  {porHora.map((h) => (
                    <div
                      key={h.hora}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1 celular:min-w-[18px]"
                      title={`${h.hora} h: ${h.cantidad} ${h.cantidad === 1 ? 'pedido' : 'pedidos'}`}
                    >
                      <div
                        className={`w-full rounded-t ${h.cantidad === maxHora ? 'bg-olive-700' : 'bg-olive-300'}`}
                        style={{ height: `${Math.max(4, Math.round((h.cantidad / maxHora) * 100))}%` }}
                      />
                      <span className="text-[10px] text-muted">{h.hora}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Top de productos */}
            <div className="mt-4 rounded-2xl border border-line bg-surface p-5 celular:p-4">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-[15px] font-bold tracking-tight">Top de productos</h2>
                <span className="text-[12.5px] text-muted">por cantidad vendida</span>
              </div>
              {top.length === 0 ? (
                <p className="text-[14px] text-muted">Sin productos en este rango.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {top.map((p, i) => (
                    <div key={p.nombreProducto} className="grid grid-cols-[22px_1fr_auto] items-center gap-3">
                      <span className="font-display text-[15px] font-extrabold text-olive-600">{i + 1}</span>
                      <div className="min-w-0">
                        <div className="truncate text-[14px] font-semibold">{p.nombreProducto}</div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-olive-100">
                          <div className="h-full rounded-full bg-olive-500" style={{ width: `${Math.round((p.cantidad / maxTop) * 100)}%` }} />
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-display text-[16px] font-bold">{p.cantidad}</span>
                        <span className="block text-[12px] text-muted">{precioCorto(p.totalCentavos)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Ventas por rubro / origen / zona */}
            <div className="mt-4 rounded-2xl border border-line bg-surface p-5 celular:p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-[15px] font-bold tracking-tight">Ventas por…</h2>
                <div className="flex gap-1 rounded-xl border border-line bg-canvas p-1 text-[13px]">
                  {([
                    ['rubro', 'Rubro'],
                    ['origen', 'Origen'],
                    ['zona', 'Zona'],
                  ] as [Dimension, string][]).map(([valor, label]) => (
                    <button
                      key={valor}
                      type="button"
                      onClick={() => setDim(valor)}
                      className={`h-8 rounded-lg px-3.5 font-semibold celular:h-10 ${
                        dim === valor ? 'bg-surface text-ink shadow-sm' : 'text-muted'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              {desglose.length === 0 ? (
                <p className="text-[14px] text-muted">
                  {dim === 'zona' ? 'No hubo envíos en este rango.' : 'Sin datos en este rango.'}
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {desglose.map((g) => (
                    <div key={g.clave} className="grid grid-cols-[130px_1fr_110px] items-center gap-3 celular:grid-cols-[84px_minmax(0,1fr)_92px]">
                      <span className="truncate text-[14px] font-semibold">{g.clave}</span>
                      <div className="h-4 overflow-hidden rounded-full bg-olive-100">
                        <div
                          className="h-full rounded-full bg-olive-500"
                          style={{ width: `${Math.round((g.totalCentavos / desglose[0].totalCentavos) * 100)}%` }}
                        />
                      </div>
                      <div className="text-right">
                        <span className="font-display text-[15px] font-bold">{precioCorto(g.totalCentavos)}</span>
                        <span className="block text-[11.5px] text-muted">
                          {Math.round((g.totalCentavos / totalDesglose) * 100)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tabla de pedidos del período */}
            <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="grid grid-cols-[100px_90px_1fr_120px_130px] gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted celular:hidden">
                <span>Fecha</span>
                <span>#</span>
                <span>Cliente</span>
                <span>Entrega</span>
                <span className="text-right">Total</span>
              </div>
              {filas.map((p, i) => (
                <div
                  key={p.id}
                  className={`grid grid-cols-[100px_90px_1fr_120px_130px] items-center gap-2 px-5 py-2.5 text-[14px] celular:grid-cols-[minmax(0,1fr)_auto] celular:gap-x-3 celular:gap-y-0.5 celular:px-4 ${
                    i < filas.length - 1 ? 'border-b border-line' : ''
                  } ${p.estado === 'cancelado' ? 'text-muted line-through' : ''}`}
                >
                  <span className="contents celular:flex celular:items-baseline celular:gap-2">
                    <span className="text-muted">{corto(diaCordoba(p.fecha))}</span>
                    <span className="font-bold">#{p.id}</span>
                  </span>
                  <span className="celular:col-start-1 celular:row-start-2">{p.clienteNombre ?? 'Mostrador'}</span>
                  <span className="text-muted celular:col-start-2 celular:row-start-2 celular:text-right">{p.entregaDomicilio ? 'Envío' : 'Retira'}</span>
                  <span className="text-right font-display font-bold celular:col-start-2 celular:row-start-1">{precioCorto(p.totalCentavos)}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
