import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { listarPedidos, novedadesPedidos } from '@/lib/db/pedidos';
import { ZONA_LOCAL } from '@/lib/fechas';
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

export default function PedidosPage() {
  // La cola se arma con los pedidos reales de la base en cada request. Bajo
  // cacheComponents la lectura dinámica va dentro de un límite de Suspense.
  return (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center text-[14px] text-muted">
          Cargando pedidos…
        </div>
      }
    >
      <ContenidoPedidos />
    </Suspense>
  );
}

async function ContenidoPedidos() {
  await connection();
  // La firma se lee antes que la lista: si entra un pedido en el medio, la próxima
  // consulta lo detecta; al revés, quedaría sin mostrar.
  const { firma } = await novedadesPedidos();
  const pedidos = await listarPedidos();
  const fecha = pedidos.length > 0 ? fechaLarga(pedidos[0].creadoEn) : '';
  return <ListaPedidos pedidos={pedidos} fecha={fecha} firma={firma} />;
}
