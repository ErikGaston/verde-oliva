import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { obtenerUsuario } from '@/lib/db/usuarios';
import { idDeRuta } from '@/lib/ruta';
import { EncabezadoVolver } from '../../_components/encabezado-volver';
import { DatoEnLinea, EsqueletoFormPersona } from '../../_components/esqueletos';
import { FormUsuario } from '../_components/form-usuario';
import { ROL_LABEL } from '../_datos-muestra';

export const metadata: Metadata = { title: 'Editar usuario · Verde Oliva' };

type Params = Promise<{ id: string }>;

async function cargar(params: Params) {
  await connection();
  const usuario = await obtenerUsuario(await idDeRuta(params));
  if (!usuario) notFound();
  return usuario;
}

type Datos = ReturnType<typeof cargar>;

export default function EditarUsuarioPage({ params }: { params: Params }) {
  // Se lee una sola vez, sin esperar: el título ya se ve y cada parte espera adentro
  // de su propio Suspense.
  const datos = cargar(params);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <EncabezadoVolver href="/admin/usuarios" volverA="usuarios" titulo="Editar usuario">
        <Suspense fallback={<DatoEnLinea />}>
          <Detalle datos={datos} />
        </Suspense>
      </EncabezadoVolver>

      <div className="flex flex-1 flex-col px-7 pb-7 celular:px-4 celular:pb-6">
        <Suspense fallback={<EsqueletoFormPersona etiqueta="Cargando usuario" />}>
          <Formulario datos={datos} />
        </Suspense>
      </div>
    </div>
  );
}

async function Detalle({ datos }: { datos: Datos }) {
  const usuario = await datos;
  return `${ROL_LABEL[usuario.rol]} · ${usuario.nombre}`;
}

async function Formulario({ datos }: { datos: Datos }) {
  const usuario = await datos;
  // La key sale de los datos: al reabrir la pantalla recién guardada, el router muestra
  // primero su copia vieja; cuando llegan los nuevos, el form arranca de cero.
  return <FormUsuario key={JSON.stringify(usuario)} usuario={usuario} />;
}
