import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { listarEmpleados } from '@/lib/db/empleados';
import { DatoEnLinea, EsqueletoPersonas } from '../_components/esqueletos';

export const metadata: Metadata = { title: 'Empleados · Verde Oliva' };

async function cargar() {
  await connection();
  return listarEmpleados();
}

type Datos = ReturnType<typeof cargar>;

export default function EmpleadosPage() {
  // Se lee una sola vez, sin esperar: el título y el botón ya se ven, y cada parte
  // espera adentro de su propio Suspense.
  const datos = cargar();

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-end justify-between px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pb-3 celular:pt-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Empleados</h1>
          <p className="text-[14px] text-muted">
            Quién ficha entrada y salida.{' '}
            <Suspense fallback={<DatoEnLinea />}>
              <Cantidades datos={datos} />
            </Suspense>
          </p>
        </div>
        <Link
          href="/admin/empleados/nuevo"
          className="flex h-12 items-center gap-2 rounded-xl bg-olive-600 px-5 font-display text-[15px] font-bold text-cream celular:justify-center"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Nuevo empleado
        </Link>
      </header>

      <Suspense fallback={<EsqueletoPersonas etiqueta="Cargando empleados" />}>
        <Contenido datos={datos} />
      </Suspense>
    </div>
  );
}

async function Cantidades({ datos }: { datos: Datos }) {
  const empleados = await datos;
  return `${empleados.length} empleados · ${empleados.filter((e) => e.activo).length} activos.`;
}

async function Contenido({ datos }: { datos: Datos }) {
  const empleados = await datos;
  return (
    <div className="flex flex-1 flex-col px-7 pb-6 celular:px-4">
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="grid grid-cols-[1fr_1fr_140px_90px] gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted celular:hidden">
          <span>Nombre</span>
          <span>Usuario del sistema</span>
          <span>Estado</span>
          <span className="text-right">Editar</span>
        </div>

        <div className="flex-1 overflow-y-auto">
          {empleados.length === 0 ? (
            <p className="px-5 py-10 text-center text-[14px] text-muted">
              Todavía no hay empleados. Sumá al primero con “Nuevo empleado”.
            </p>
          ) : (
            empleados.map((e, i) => (
              <div
                key={e.id}
                className={`grid grid-cols-[1fr_1fr_140px_90px] items-center gap-2 px-5 py-3.5 text-[14px] hover:bg-cream celular:grid-cols-[minmax(0,1fr)_auto] celular:gap-x-3 celular:gap-y-1 celular:px-4 ${
                  i < empleados.length - 1 ? 'border-b border-line' : ''
                }`}
              >
                <span className="flex items-center gap-3 font-semibold">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-olive-100 font-bold text-olive-700 celular:shrink-0">
                    {e.nombre.trim().charAt(0).toUpperCase()}
                  </span>
                  {e.nombre}
                </span>
                <span className="text-muted celular:col-start-1 celular:row-start-2 celular:pl-12">
                  <span className="hidden celular:inline">Usuario: </span>
                  {e.usuarioNombre ?? '—'}
                </span>
                <span className="celular:col-start-1 celular:row-start-3 celular:pl-12">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-[12.5px] font-semibold ${
                      e.activo ? 'bg-olive-600 text-cream' : 'bg-olive-100 text-muted'
                    }`}
                  >
                    {e.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </span>
                <span className="text-right celular:col-start-2 celular:row-start-1 celular:row-span-3">
                  <Link
                    href={`/admin/empleados/${e.id}`}
                    aria-label={`Editar ${e.nombre}`}
                    className="inline-grid h-9 w-9 place-items-center rounded-lg border border-line bg-cream celular:h-11 celular:w-11"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M12 20h9M16 4l4 4L8 20H4v-4L16 4Z" />
                    </svg>
                  </Link>
                </span>
              </div>
            ))
          )}
        </div>

        <p className="border-t border-line px-5 py-3 text-[12.5px] text-muted">
          Fichan todos los empleados, usen o no el sistema de pedidos. El PIN de 4 dígitos evita que uno fiche por otro.
        </p>
      </div>
    </div>
  );
}
