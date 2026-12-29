import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { listarZonas } from '@/lib/db/zonas';
import { EsqueletoListaConForm } from '../_components/esqueletos';
import { PanelZonas } from './_components/panel-zonas';

export const metadata: Metadata = { title: 'Zonas de envío · Verde Oliva' };

export default function ZonasPage() {
  return (
    <>
      <header className="px-7 pb-4 pt-6 celular:px-4 celular:pb-3 celular:pt-4">
        <h1 className="font-display text-[26px] font-extrabold tracking-tight">Zonas de envío</h1>
        <p className="text-[14px] text-muted">
          El costo de envío sale de la zona que elegís al tomar el pedido.
        </p>
      </header>
      <Suspense fallback={<EsqueletoListaConForm etiqueta="Cargando zonas" />}>
        <ContenidoZonas />
      </Suspense>
    </>
  );
}

async function ContenidoZonas() {
  // `connection()` marca la lectura como dependiente del request (reemplaza a
  // `export const dynamic`, incompatible con cacheComponents). Las zonas reales
  // se leen de la base en cada request.
  await connection();
  // Las zonas de envío son solo del administrador (decisión D2).
  const session = await auth();
  if (session?.user?.rol !== 'admin') redirect('/admin');
  const zonas = await listarZonas();
  return <PanelZonas zonas={zonas} />;
}
