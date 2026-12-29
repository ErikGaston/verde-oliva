import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { obtenerConfiguracion } from '@/lib/db/configuracion';
import { obtenerPedido } from '@/lib/db/pedidos';
import { idDeRuta } from '@/lib/ruta';
import { EsqueletoDetallePedido } from '../../_components/esqueletos';
import { DetallePedido } from '../_components/detalle-pedido';

export const metadata: Metadata = {
  title: 'Pedido · Verde Oliva',
};

type Params = Promise<{ id: string }>;

export default function DetallePedidoPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<EsqueletoDetallePedido />}>
      <ContenidoDetalle params={params} />
    </Suspense>
  );
}

async function ContenidoDetalle({ params }: { params: Params }) {
  await connection();
  const id = await idDeRuta(params);
  const [pedido, local, session] = await Promise.all([
    obtenerPedido(id),
    obtenerConfiguracion(),
    auth(),
  ]);
  if (!pedido) notFound();

  return <DetallePedido pedido={pedido} local={local} esAdmin={session?.user?.rol === 'admin'} />;
}
