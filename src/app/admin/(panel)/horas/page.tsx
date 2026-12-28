import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { diaCordoba } from '@/lib/fechas';
import { reporteDeHoras } from '@/lib/rrhh/reporte-horas';
import { listarEmpleados } from '@/lib/db/empleados';
import { marcasDelMes } from '@/lib/db/fichajes';
import { PanelHoras } from './_components/panel-horas';

export const metadata: Metadata = { title: 'Horas · Verde Oliva' };

// Mes de Córdoba de un instante, como { anio, mes (1-12) }.
function mesCordoba(d: Date): { anio: number; mes: number } {
  const [a, m] = diaCordoba(d).split('-');
  return { anio: Number(a), mes: Number(m) };
}

// Un valor de searchParams a entero válido, o null.
function aEntero(v: string | string[] | undefined): number | null {
  const s = Array.isArray(v) ? v[0] : v;
  const n = Number(s);
  return s !== undefined && Number.isInteger(n) ? n : null;
}

async function ContenidoHoras({
  searchParams,
}: {
  searchParams: Promise<{ anio?: string; mes?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  const actual = mesCordoba(new Date());

  const anio = aEntero(sp.anio) ?? actual.anio;
  const mesParam = aEntero(sp.mes);
  const mes = mesParam !== null && mesParam >= 1 && mesParam <= 12 ? mesParam : actual.mes;

  const [todos, marcas] = await Promise.all([listarEmpleados(), marcasDelMes(anio, mes)]);

  // Entran al reporte los activos y, además, cualquiera con marcas en el mes (un
  // empleado dado de baja que trabajó antes igual se liquida por sus horas).
  const idsConMarcas = new Set(marcas.map((m) => m.empleadoId));
  const empleados = todos
    .filter((e) => e.activo || idsConMarcas.has(e.id))
    .map((e) => ({ id: e.id, nombre: e.nombre }));

  const reporte = reporteDeHoras(marcas, empleados, anio, mes);

  return <PanelHoras reporte={reporte} mes={{ anio, mes }} mesActual={actual} />;
}

export default function HorasPage({
  searchParams,
}: {
  searchParams: Promise<{ anio?: string; mes?: string }>;
}) {
  return (
    <Suspense fallback={<div className="grid h-full place-items-center text-muted">Cargando…</div>}>
      <ContenidoHoras searchParams={searchParams} />
    </Suspense>
  );
}
