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
import { AvisoConfirmado } from './_components/aviso-confirmado';

export const metadata: Metadata = {
  title: 'Pedido · Verde Oliva',
};

type Params = Promise<{ id: string }>;
type Search = Promise<{ confirmado?: string }>;

export default function DetallePedidoPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  return (
    <Suspense fallback={<EsqueletoDetallePedido />}>
      <ContenidoDetalle params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ContenidoDetalle({ params, searchParams }: { params: Params; searchParams: Search }) {
  await connection();
  const id = await idDeRuta(params);
  const [pedido, local, session, { confirmado }] = await Promise.all([
    obtenerPedido(id),
    obtenerConfiguracion(),
    auth(),
    searchParams,
  ]);
  if (!pedido) notFound();

  return (
    <>
      {confirmado === '1' && <AvisoConfirmado numero={id} />}
      <DetallePedido pedido={pedido} local={local} esAdmin={session?.user?.rol === 'admin'} />
    </>
  );
}
