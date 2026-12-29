import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { listarAdicionales } from '@/lib/db/adicionales';
import { PanelAdicionales } from './_components/panel-adicionales';

export const metadata: Metadata = { title: 'Adicionales · Verde Oliva' };

export default function AdicionalesPage() {
  return (
    <>
      <header className="px-7 pb-4 pt-6 celular:px-4 celular:pb-3 celular:pt-4">
        <h1 className="font-display text-[26px] font-extrabold tracking-tight">Adicionales</h1>
        <p className="text-[14px] text-muted">
          Extras con precio que se suman a cualquier producto, al tomar el pedido y en el menú de la
          web.
        </p>
      </header>
      <Suspense
        fallback={
          <div className="grid flex-1 place-items-center text-[14px] text-muted">
            Cargando adicionales…
          </div>
        }
      >
        <ContenidoAdicionales />
      </Suspense>
    </>
  );
}

async function ContenidoAdicionales() {
  await connection();
  // El catálogo es solo del administrador (decisión D2).
  const session = await auth();
  if (session?.user?.rol !== 'admin') redirect('/admin');

  return <PanelAdicionales adicionales={await listarAdicionales()} />;
}
