import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { contarProductosPorRubro, listarRubros } from '@/lib/db/rubros';
import { PanelRubros } from './_components/panel-rubros';

export const metadata: Metadata = { title: 'Rubros · Verde Oliva' };

export default function RubrosPage() {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-end justify-between px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pb-3 celular:pt-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Rubros</h1>
          <p className="text-[14px] text-muted">
            Ordená cómo se ven las categorías del menú. Un rubro inactivo no aparece en la carta ni en
            las solapas para tomar pedidos.
          </p>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="grid flex-1 place-items-center text-[14px] text-muted">
            Cargando rubros…
          </div>
        }
      >
        <ContenidoRubros />
      </Suspense>
    </div>
  );
}

async function ContenidoRubros() {
  await connection();
  // El catálogo es solo del administrador (decisión D2).
  const session = await auth();
  if (session?.user?.rol !== 'admin') redirect('/admin');

  const [rubros, productosPorRubro] = await Promise.all([listarRubros(), contarProductosPorRubro()]);
  return <PanelRubros rubros={rubros} productosPorRubro={productosPorRubro} />;
}
