import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { obtenerProducto } from '@/lib/db/productos';
import { listarRubros } from '@/lib/db/rubros';
import { idDeRuta } from '@/lib/ruta';
import { EncabezadoVolver } from '../../_components/encabezado-volver';
import { DatoEnLinea, EsqueletoFormProducto } from '../../_components/esqueletos';
import { FormProducto } from '../_components/form-producto';

export const metadata: Metadata = { title: 'Editar producto · Verde Oliva' };

type Params = Promise<{ id: string }>;

async function cargar(params: Params) {
  await connection();
  const id = await idDeRuta(params);
  const [producto, rubros] = await Promise.all([obtenerProducto(id), listarRubros()]);
  if (!producto) notFound();
  return { producto, rubros };
}

type Datos = ReturnType<typeof cargar>;

export default function EditarProductoPage({ params }: { params: Params }) {
  // Se lee una sola vez, sin esperar: el título ya se ve y cada parte espera adentro
  // de su propio Suspense.
  const datos = cargar(params);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <EncabezadoVolver href="/admin/productos" volverA="productos" titulo="Editar producto">
        <Suspense fallback={<DatoEnLinea />}>
          <Detalle datos={datos} />
        </Suspense>
      </EncabezadoVolver>

      <div className="no-sb flex-1 overflow-y-auto px-7 pb-7 celular:px-4 celular:pb-6">
        <Suspense fallback={<EsqueletoFormProducto />}>
          <Formulario datos={datos} />
        </Suspense>
      </div>
    </div>
  );
}

async function Detalle({ datos }: { datos: Datos }) {
  const { producto, rubros } = await datos;
  const rubro = rubros.find((r) => r.id === producto.rubroId)?.nombre ?? 'Sin rubro';
  return `${rubro} · ${producto.nombre}`;
}

async function Formulario({ datos }: { datos: Datos }) {
  const { producto, rubros } = await datos;
  // La key sale de los datos: al reabrir la pantalla recién guardada, el router muestra
  // primero su copia vieja; cuando llegan los nuevos, el form arranca de cero.
  return <FormProducto key={JSON.stringify(producto)} producto={producto} rubros={rubros} />;
}
