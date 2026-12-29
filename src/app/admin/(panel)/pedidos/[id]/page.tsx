import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { obtenerConfiguracion } from '@/lib/db/configuracion';
import { obtenerPedido } from '@/lib/db/pedidos';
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
  const idNum = Number(id);
  if (!Number.isInteger(idNum) || idNum <= 0) notFound();

  // La lectura del pedido (dinámica) va dentro de un límite de Suspense para no
  // bloquear el prerender bajo cacheComponents (patrón de productos).
  return (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center text-[14px] text-muted">
          Cargando pedido…
        </div>
      }
    >
      <ContenidoDetalle idNum={idNum} />
    </Suspense>
  );
}

async function ContenidoDetalle({ idNum }: { idNum: number }) {
  await connection();
  const [pedido, local] = await Promise.all([obtenerPedido(idNum), obtenerConfiguracion()]);
  if (!pedido) notFound();

  const session = await auth();
  const esAdmin = session?.user?.rol === 'admin';

  return <DetallePedido pedido={pedido} local={local} esAdmin={esAdmin} />;
}
