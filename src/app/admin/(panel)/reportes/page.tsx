import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { pedidosDelRango } from '@/lib/db/reportes';
import { diaCordoba } from '@/lib/fechas';
import { leerRango, rangosRapidos } from '@/lib/reportes/rango';
import { PanelReportes } from './_components/panel-reportes';

export const metadata: Metadata = { title: 'Reportes · Verde Oliva' };

type Parametros = Promise<{ desde?: string | string[]; hasta?: string | string[] }>;

// Un parámetro repetido en la URL llega como array: se toma el primero.
function uno(v: string | string[] | undefined): string | null {
  return (Array.isArray(v) ? v[0] : v) ?? null;
}

export default function ReportesPage({ searchParams }: { searchParams: Parametros }) {
  return (
    <>
      <header className="px-7 pb-4 pt-6 celular:px-4 celular:pb-3 celular:pt-4">
        <h1 className="font-display text-[26px] font-extrabold tracking-tight">Reporte de ventas</h1>
        <p className="text-[14px] text-muted">Pedidos y total vendido por rango de fechas.</p>
      </header>
      <Suspense
        fallback={
          <div className="grid flex-1 place-items-center text-[14px] text-muted">
            Cargando reporte…
          </div>
        }
      >
        <ContenidoReportes searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ContenidoReportes({ searchParams }: { searchParams: Parametros }) {
  await connection();
  // Los reportes son solo del administrador (decisión D2).
  const session = await auth();
  if (session?.user?.rol !== 'admin') redirect('/admin');

  const { desde, hasta } = await searchParams;
  const hoy = diaCordoba(new Date());
  const rango = leerRango(uno(desde), uno(hasta), hoy);
  const pedidos = await pedidosDelRango(rango);
  return <PanelReportes pedidos={pedidos} rango={rango} rapidos={rangosRapidos(hoy)} />;
}
