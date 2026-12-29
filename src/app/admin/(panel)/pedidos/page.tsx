import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { listarPedidos, novedadesPedidos } from '@/lib/db/pedidos';
import { ZONA_LOCAL } from '@/lib/fechas';
import { DatoEnLinea, EsqueletoPedidos } from '../_components/esqueletos';
import { AvisoSonoro } from './_components/aviso-sonoro';
import { ListaPedidos } from './_components/lista-pedidos';

export const metadata: Metadata = {
  title: 'Pedidos · Verde Oliva',
};

// Día del pedido más reciente, para el encabezado de la cola ("Jueves 22 de
// diciembre"). Con la base real es el día del último pedido cargado.
function fechaLarga(d: Date): string {
  const texto = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: ZONA_LOCAL,
  }).format(d);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

async function cargar() {
  await connection();
  // La firma se lee antes que la lista: si entra un pedido en el medio, la próxima
  // consulta lo detecta; al revés, quedaría sin mostrar.
  const { firma } = await novedadesPedidos();
  return { firma, pedidos: await listarPedidos() };
}

type Datos = ReturnType<typeof cargar>;

export default function PedidosPage() {
  // Se lee una sola vez, sin esperar: el título y los botones ya se ven, y cada parte
  // espera adentro de su propio Suspense.
  const datos = cargar();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-end justify-between px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pb-3 celular:pt-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Pedidos</h1>
          <p className="text-[14px] text-muted">
            <Suspense fallback={<DatoEnLinea className="w-56" />}>
              <Resumen datos={datos} />
            </Suspense>
          </p>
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
      <Suspense fallback={<EsqueletoPedidos />}>
        <Contenido datos={datos} />
      </Suspense>
    </div>
  );
}

async function Resumen({ datos }: { datos: Datos }) {
  const { pedidos } = await datos;
  const cantidad = `${pedidos.length} ${pedidos.length === 1 ? 'pedido' : 'pedidos'}`;
  return pedidos.length > 0 ? `${fechaLarga(pedidos[0].creadoEn)} · ${cantidad}` : cantidad;
}

async function Contenido({ datos }: { datos: Datos }) {
  const { pedidos, firma } = await datos;
  return <ListaPedidos pedidos={pedidos} firma={firma} />;
}
