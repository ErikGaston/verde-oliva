import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { pedidoMuestraPorId } from '../_datos-muestra';
import { DetallePedido } from '../_components/detalle-pedido';

export const metadata: Metadata = {
  title: 'Pedido · Verde Oliva',
};

// Ruta dinámica por id, no se prerenderiza.
export const instant = false;

export default async function DetallePedidoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pedido = pedidoMuestraPorId(Number(id));
  if (!pedido) notFound();

  const session = await auth();
  const esAdmin = session?.user?.rol === 'admin';

  return <DetallePedido pedido={pedido} esAdmin={esAdmin} />;
}
