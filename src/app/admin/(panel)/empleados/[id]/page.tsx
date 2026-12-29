import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { obtenerEmpleado } from '@/lib/db/empleados';
import { listarUsuarios } from '@/lib/db/usuarios';
import { idDeRuta } from '@/lib/ruta';
import { EncabezadoVolver } from '../../_components/encabezado-volver';
import { DatoEnLinea, EsqueletoFormPersona } from '../../_components/esqueletos';
import { FormEmpleado } from '../_components/form-empleado';

export const metadata: Metadata = { title: 'Editar empleado · Verde Oliva' };

type Params = Promise<{ id: string }>;

async function cargar(params: Params) {
  await connection();
  const id = await idDeRuta(params);
  const [empleado, usuarios] = await Promise.all([obtenerEmpleado(id), listarUsuarios()]);
  if (!empleado) notFound();
  return { empleado, usuarios };
}

type Datos = ReturnType<typeof cargar>;

export default function EditarEmpleadoPage({ params }: { params: Params }) {
  // Se lee una sola vez, sin esperar: el título ya se ve y cada parte espera adentro
  // de su propio Suspense.
  const datos = cargar(params);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <EncabezadoVolver href="/admin/empleados" volverA="empleados" titulo="Editar empleado">
        <Suspense fallback={<DatoEnLinea />}>
          <Detalle datos={datos} />
        </Suspense>
      </EncabezadoVolver>

      <div className="flex flex-1 flex-col px-7 pb-7 celular:px-4 celular:pb-6">
        <Suspense fallback={<EsqueletoFormPersona etiqueta="Cargando empleado" />}>
          <Formulario datos={datos} />
        </Suspense>
      </div>
    </div>
  );
}

async function Detalle({ datos }: { datos: Datos }) {
  const { empleado } = await datos;
  return `${empleado.activo ? 'Activo' : 'Inactivo'} · ${empleado.nombre}`;
}

async function Formulario({ datos }: { datos: Datos }) {
  const { empleado, usuarios } = await datos;
  // La key sale de los datos: al reabrir la pantalla recién guardada, el router muestra
  // primero su copia vieja; cuando llegan los nuevos, el form arranca de cero.
  return <FormEmpleado key={JSON.stringify(empleado)} empleado={empleado} usuarios={usuarios} />;
}
