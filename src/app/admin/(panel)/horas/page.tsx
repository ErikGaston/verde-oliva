import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { leerMes, mesCordoba } from '@/lib/rrhh/mes';
import { reporteDeHoras } from '@/lib/rrhh/reporte-horas';
import { listarEmpleados } from '@/lib/db/empleados';
import { marcasDelMes } from '@/lib/db/fichajes';
import { EsqueletoHoras, EsqueletoMes } from '../_components/esqueletos';
import { NavegadorMes } from './_components/navegador-mes';
import { PanelHoras } from './_components/panel-horas';

export const metadata: Metadata = { title: 'Horas · Verde Oliva' };

type Parametros = Promise<{ anio?: string | string[]; mes?: string | string[] }>;

export default function HorasPage({ searchParams }: { searchParams: Parametros }) {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex flex-wrap items-end justify-between gap-3 px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:px-4 celular:pb-3 celular:pt-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Reporte de horas</h1>
          <p className="text-[14px] text-muted">Horas trabajadas por empleado, para la liquidación del mes.</p>
        </div>
        <Suspense fallback={<EsqueletoMes />}>
          <ContenidoMes searchParams={searchParams} />
        </Suspense>
      </header>
      <Suspense fallback={<EsqueletoHoras />}>
        <ContenidoHoras searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ContenidoMes({ searchParams }: { searchParams: Parametros }) {
  await connection();
  const mesActual = mesCordoba(new Date());
  return <NavegadorMes mes={leerMes(await searchParams, mesActual)} mesActual={mesActual} />;
}

async function ContenidoHoras({ searchParams }: { searchParams: Parametros }) {
  await connection();
  const { anio, mes } = leerMes(await searchParams, mesCordoba(new Date()));
  const [todos, marcas] = await Promise.all([listarEmpleados(), marcasDelMes(anio, mes)]);

  // Entran al reporte los activos y, además, cualquiera con marcas en el mes (un
  // empleado dado de baja que trabajó antes igual se liquida por sus horas).
  const idsConMarcas = new Set(marcas.map((m) => m.empleadoId));
  const empleados = todos
    .filter((e) => e.activo || idsConMarcas.has(e.id))
    .map((e) => ({ id: e.id, nombre: e.nombre }));

  return <PanelHoras reporte={reporteDeHoras(marcas, empleados, anio, mes)} mes={{ anio, mes }} />;
}
