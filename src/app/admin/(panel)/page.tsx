import type { Metadata } from 'next';
import Link from 'next/link';
import { auth } from '@/auth';
import { precioCorto } from '@/lib/dinero';
import { ZONA_LOCAL } from '@/lib/fechas';
import {
  STATS_MUESTRA,
  ULTIMOS_PEDIDOS_MUESTRA,
  type EstadoPedido,
} from './_datos-muestra';

export const metadata: Metadata = {
  title: 'Inicio · Verde Oliva',
};

// Depende de la sesión (saludo), no se prerenderiza.
export const instant = false;

const ESTADO_BADGE: Record<EstadoPedido, { label: string; clase: string }> = {
  en_preparacion: { label: 'En prep.', clase: 'bg-amber/10 text-amber' },
  listo: { label: 'Listo', clase: 'bg-olive-100 text-olive-700' },
  en_camino: { label: 'En camino', clase: 'bg-olive-100 text-olive-700' },
  entregado: { label: 'Entregado', clase: 'bg-olive-100 text-olive-700' },
  cancelado: { label: 'Cancelado', clase: 'bg-red-100 text-red-700' },
};

function fechaHoy(): string {
  const texto = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: ZONA_LOCAL,
  }).format(new Date());
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const ACCESOS = [
  { href: '/admin/pedidos', titulo: 'Pedidos', nota: 'Ver y gestionar' },
  { href: '/admin/productos', titulo: 'Productos', nota: 'Precios y menú' },
  { href: '/admin/zonas', titulo: 'Zonas de envío', nota: 'Nombre y precio' },
  { href: '/admin/reportes', titulo: 'Reportes', nota: 'Ventas por fecha' },
];

export default async function InicioAdmin() {
  const session = await auth();
  const nombre = session?.user?.name ?? 'equipo';
  const stats = STATS_MUESTRA;

  return (
    <>
      <header className="flex items-end justify-between px-7 pt-6 pb-4 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pt-4 celular:pb-3">
        <div>
          <h1 className="font-display text-[28px] font-extrabold tracking-tight">
            Hola, {nombre}
          </h1>
          <p className="text-[14px] text-muted">
            {fechaHoy()} · <span className="font-semibold text-olive-700">Local abierto</span>
          </p>
        </div>
        <Link
          href="/admin/pedidos/nuevo"
          className="flex h-14 items-center gap-2.5 rounded-2xl bg-olive-600 px-6 font-display text-[17px] font-bold text-cream active:scale-[.99] celular:justify-center"
        >
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
          Tomar pedido
        </Link>
      </header>

      <div className="flex-1 overflow-y-auto px-7 pb-6 celular:px-4">
        {/* Stats del día (datos de muestra) */}
        <div className="grid grid-cols-3 gap-4 celular:grid-cols-2 celular:gap-3">
          <article className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
            <div className="text-[13px] font-semibold text-muted">Pedidos de hoy</div>
            <div className="mt-1 font-display text-[34px] font-extrabold tracking-tight">
              {stats.pedidosHoy}
            </div>
            <div className="mt-0.5 text-[12.5px] text-muted">
              {stats.enviados} enviados · {stats.retiran} retiran
            </div>
          </article>
          <article className="rounded-2xl border border-line bg-surface p-5 celular:order-first celular:col-span-2 celular:p-4">
            <div className="text-[13px] font-semibold text-muted">Vendido hoy</div>
            <div className="mt-1 font-display text-[34px] font-extrabold tracking-tight">
              {precioCorto(stats.vendidoCentavos)}
            </div>
            <div className="mt-0.5 text-[12.5px] text-muted">
              Promedio {precioCorto(stats.promedioCentavos)} / pedido
            </div>
          </article>
          <article className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
            <div className="text-[13px] font-semibold text-muted">En preparación</div>
            <div className="mt-1 font-display text-[34px] font-extrabold tracking-tight text-amber">
              {stats.enPreparacion}
            </div>
            <div className="mt-0.5 text-[12.5px] text-muted">Pendientes de cerrar</div>
          </article>
        </div>

        {/* Accesos */}
        <h2 className="mt-6 mb-3 font-display text-[16px] font-bold tracking-tight">Gestión</h2>
        <div className="grid grid-cols-4 gap-4 celular:grid-cols-2 celular:gap-3">
          {ACCESOS.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="flex h-32 flex-col justify-between rounded-2xl border border-line bg-surface p-5 hover:border-olive-300 celular:h-28 celular:p-4"
            >
              <svg className="h-8 w-8 text-olive-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                <path d="M4 6h16M4 12h16M4 18h10" />
              </svg>
              <div>
                <div className="font-display text-[16px] font-bold">{a.titulo}</div>
                <div className="text-[12.5px] text-muted">{a.nota}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Últimos pedidos (datos de muestra) */}
        <div className="mt-6 mb-3 flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold tracking-tight">Últimos pedidos</h2>
          <Link href="/admin/pedidos" className="text-[13px] font-semibold text-olive-700 hover:underline celular:-my-3 celular:py-3">
            Ver todos
          </Link>
        </div>
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="grid grid-cols-[80px_1fr_120px_120px_110px] gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold tracking-wide text-muted uppercase celular:hidden">
            <span>#</span>
            <span>Cliente</span>
            <span>Entrega</span>
            <span>Total</span>
            <span>Estado</span>
          </div>
          {ULTIMOS_PEDIDOS_MUESTRA.map((p, i) => {
            const badge = ESTADO_BADGE[p.estado];
            const ultimo = i === ULTIMOS_PEDIDOS_MUESTRA.length - 1;
            return (
              <div
                key={p.id}
                className={`grid grid-cols-[80px_1fr_120px_120px_110px] items-center gap-2 px-5 py-3 text-[14px] celular:grid-cols-[minmax(0,1fr)_auto] celular:gap-x-3 celular:gap-y-1 celular:px-4 ${
                  ultimo ? '' : 'border-b border-line'
                }`}
              >
                <span className="font-bold">#{p.id}</span>
                <span className="celular:col-start-1 celular:row-start-2">{p.cliente}</span>
                <span className="text-muted celular:col-start-1 celular:row-start-3 celular:text-[13px]">{p.envio ? 'Envío' : 'Retira'}</span>
                <span className="font-semibold celular:col-start-2 celular:row-start-2 celular:text-right">{precioCorto(p.totalCentavos)}</span>
                <span className="celular:col-start-2 celular:row-start-1 celular:text-right">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-bold ${badge.clase}`}>
                    {badge.label}
                  </span>
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-[12px] text-muted">
          Los números y pedidos son datos de muestra: se conectan a la base al construir los pedidos
          (VO-9), una vez configurada la base (VO-1).
        </p>
      </div>
    </>
  );
}
