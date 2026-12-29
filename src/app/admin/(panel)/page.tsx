import type { Metadata } from 'next';
import Link from 'next/link';
import { auth } from '@/auth';
import { obtenerConfiguracion } from '@/lib/db/configuracion';
import { contarEnPreparacion, resumenDe, ultimosPedidos } from '@/lib/db/reportes';
import { precioCorto } from '@/lib/dinero';
import { diaCordoba, ZONA_LOCAL } from '@/lib/fechas';
import { estadoDeAtencion } from '@/lib/horarios';
import { ESTADO_BADGE, ESTADO_LABEL } from './pedidos/_presentacion';

export const metadata: Metadata = {
  title: 'Inicio · Verde Oliva',
};

// Depende de la sesión (saludo) y de los pedidos del día, no se prerenderiza.
export const instant = false;

function fechaLarga(d: Date): string {
  const texto = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: ZONA_LOCAL,
  }).format(d);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Lo que toca plata o catálogo es solo del administrador (decisión D2), así que el
// operador no ve el acceso a Reportes ni el total vendido.
const ACCESOS = [
  { href: '/admin/pedidos', titulo: 'Pedidos', nota: 'Ver y gestionar' },
  { href: '/admin/productos', titulo: 'Productos', nota: 'Precios y menú' },
  { href: '/admin/zonas', titulo: 'Zonas de envío', nota: 'Nombre y precio' },
  { href: '/admin/reportes', titulo: 'Reportes', nota: 'Ventas por fecha', soloAdmin: true },
];

export default async function InicioAdmin() {
  const session = await auth();
  const nombre = session?.user?.name ?? 'equipo';
  const esAdmin = session?.user?.rol === 'admin';

  const ahora = new Date();
  const [hoy, enPreparacion, ultimos, config] = await Promise.all([
    resumenDe(diaCordoba(ahora)),
    contarEnPreparacion(),
    ultimosPedidos(),
    obtenerConfiguracion(),
  ]);
  const atencion = estadoDeAtencion(config.horarios, config.cerradoHoy, ahora);
  const accesos = ACCESOS.filter((a) => esAdmin || !a.soloAdmin);

  return (
    <>
      <header className="flex items-end justify-between px-7 pt-6 pb-4 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pt-4 celular:pb-3">
        <div>
          <h1 className="font-display text-[28px] font-extrabold tracking-tight">
            Hola, {nombre}
          </h1>
          <p className="text-[14px] text-muted">
            {fechaLarga(ahora)} ·{' '}
            <span className={`font-semibold ${atencion.abierto ? 'text-olive-700' : 'text-terra'}`}>
              Local {atencion.abierto ? 'abierto' : 'cerrado'}
            </span>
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
        {/* Números del día */}
        <div
          className={`grid gap-4 celular:grid-cols-2 celular:gap-3 ${esAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}
        >
          <article className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
            <div className="text-[13px] font-semibold text-muted">Pedidos de hoy</div>
            <div className="mt-1 font-display text-[34px] font-extrabold tracking-tight">
              {hoy.pedidos}
            </div>
            <div className="mt-0.5 text-[12.5px] text-muted">
              {hoy.envios} envío · {hoy.retiran} retiran
            </div>
          </article>
          {esAdmin ? (
            <article className="rounded-2xl border border-line bg-surface p-5 celular:order-first celular:col-span-2 celular:p-4">
              <div className="text-[13px] font-semibold text-muted">Vendido hoy</div>
              <div className="mt-1 font-display text-[34px] font-extrabold tracking-tight">
                {precioCorto(hoy.vendidoCentavos)}
              </div>
              <div className="mt-0.5 text-[12.5px] text-muted">
                Promedio {precioCorto(hoy.promedioCentavos)} / pedido
              </div>
            </article>
          ) : null}
          <article className="rounded-2xl border border-line bg-surface p-5 celular:p-4">
            <div className="text-[13px] font-semibold text-muted">En preparación</div>
            <div className="mt-1 font-display text-[34px] font-extrabold tracking-tight text-amber">
              {enPreparacion}
            </div>
            <div className="mt-0.5 text-[12.5px] text-muted">Pendientes de cerrar</div>
          </article>
        </div>

        {/* Accesos */}
        <h2 className="mt-6 mb-3 font-display text-[16px] font-bold tracking-tight">Gestión</h2>
        <div
          className={`grid gap-4 celular:grid-cols-2 celular:gap-3 ${esAdmin ? 'grid-cols-4' : 'grid-cols-3'}`}
        >
          {accesos.map((a) => (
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

        {/* Últimos pedidos */}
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
          {ultimos.length === 0 ? (
            <p className="px-5 py-8 text-center text-[14px] text-muted">
              Todavía no hay pedidos. Tocá “Tomar pedido” para cargar el primero.
            </p>
          ) : (
            ultimos.map((p) => (
              <Link
                key={p.id}
                href={`/admin/pedidos/${p.id}`}
                className="grid grid-cols-[80px_1fr_120px_120px_110px] items-center gap-2 border-b border-line px-5 py-3 text-[14px] last:border-b-0 hover:bg-cream celular:grid-cols-[minmax(0,1fr)_auto] celular:gap-x-3 celular:gap-y-1 celular:px-4"
              >
                <span className="font-bold">#{p.id}</span>
                <span className="celular:col-start-1 celular:row-start-2">{p.clienteNombre ?? 'Mostrador'}</span>
                <span className="text-muted celular:col-start-1 celular:row-start-3 celular:text-[13px]">
                  {p.entregaDomicilio ? 'Envío' : 'Retira'}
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
              </Link>
            ))
          )}
        </div>
      </div>
    </>
  );
}
