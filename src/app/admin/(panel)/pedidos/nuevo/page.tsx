import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { listarAdicionalesActivos } from '@/lib/db/adicionales';
import { listarProductos } from '@/lib/db/productos';
import { listarRubros } from '@/lib/db/rubros';
import { listarZonas } from '@/lib/db/zonas';
import { TomarPedido } from './_components/tomar-pedido';
import { LIBRETA_MUESTRA } from './_libreta-muestra';

export const metadata: Metadata = { title: 'Tomar pedido · Verde Oliva' };

export default function NuevoPedidoPage() {
  // Productos, rubros, zonas y adicionales salen de la base real (VO-5/7/27): así
  // los ids que se guardan en el pedido (producto, zona, adicional) son válidos.
  // Bajo cacheComponents la lectura dinámica va dentro de un límite de Suspense.
  return (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center text-[14px] text-muted">
          Cargando…
        </div>
      }
    >
      <ContenidoNuevoPedido />
    </Suspense>
  );
}

async function ContenidoNuevoPedido() {
  await connection();
  // El ajuste manual (descuento/recargo) es solo admin (VO-24).
  const session = await auth();
  const esAdmin = session?.user?.rol === 'admin';
  const [productos, rubros, zonas, adicionales] = await Promise.all([
    listarProductos(),
    listarRubros(),
    listarZonas(),
    listarAdicionalesActivos(),
  ]);
  // La libreta de clientes (VO-26) sigue con datos de muestra hasta su ticket.
  return (
    <TomarPedido
      productos={productos}
      rubros={rubros}
      zonas={zonas}
      adicionalesDisponibles={adicionales}
      libreta={LIBRETA_MUESTRA}
      esAdmin={esAdmin}
    />
  );
}
