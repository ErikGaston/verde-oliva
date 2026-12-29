import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { EncabezadoVolver } from '../../_components/encabezado-volver';
import { EsqueletoFormPersona } from '../../_components/esqueletos';
import { FormEmpleado } from '../_components/form-empleado';
import { listarUsuarios } from '@/lib/db/usuarios';

export const metadata: Metadata = { title: 'Nuevo empleado · Verde Oliva' };

export default function NuevoEmpleadoPage() {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <EncabezadoVolver href="/admin/empleados" volverA="empleados" titulo="Nuevo empleado">
        Sumá a alguien del local para que pueda fichar.
      </EncabezadoVolver>

      <div className="flex flex-1 flex-col px-7 pb-7 celular:px-4 celular:pb-6">
        <Suspense fallback={<EsqueletoFormPersona etiqueta="Cargando empleado" />}>
          <ContenidoNuevo />
        </Suspense>
      </div>
    </div>
  );
}

async function ContenidoNuevo() {
  await connection();
  const usuarios = await listarUsuarios();
  return <FormEmpleado usuarios={usuarios} />;
}
