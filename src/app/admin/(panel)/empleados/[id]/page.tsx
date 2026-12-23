import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FormEmpleado } from '../_components/form-empleado';
import { empleadoMuestraPorId } from '../_datos-muestra';
import { USUARIOS_MUESTRA } from '../../usuarios/_datos-muestra';

export const metadata: Metadata = { title: 'Editar empleado · Verde Oliva' };

export default async function EditarEmpleadoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const empleado = empleadoMuestraPorId(Number(id));
  if (!empleado) notFound();

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-center gap-3 px-7 pb-4 pt-6">
        <Link
          href="/admin/empleados"
          aria-label="Volver a empleados"
          className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M19 12H5M11 18l-6-6 6-6" />
          </svg>
        </Link>
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Editar empleado</h1>
          <p className="text-[13px] text-muted">
            {empleado.activo ? 'Activo' : 'Inactivo'} · {empleado.nombre}
          </p>
        </div>
      </header>

      <div className="flex flex-1 flex-col px-7 pb-7">
        <FormEmpleado empleado={empleado} usuarios={USUARIOS_MUESTRA} />
      </div>
    </div>
  );
}
