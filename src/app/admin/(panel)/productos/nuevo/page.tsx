import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { listarRubros } from '@/lib/db/rubros';
import { EncabezadoVolver } from '../../_components/encabezado-volver';
import { EsqueletoFormProducto } from '../../_components/esqueletos';
import { FormProducto } from '../_components/form-producto';

export const metadata: Metadata = { title: 'Nuevo producto · Verde Oliva' };

export default function NuevoProductoPage() {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <EncabezadoVolver href="/admin/productos" volverA="productos" titulo="Nuevo producto">
        Cargá los datos y guardá para agregarlo a la carta.
      </EncabezadoVolver>

      <div className="no-sb flex-1 overflow-y-auto px-7 pb-7 celular:px-4 celular:pb-6">
        <Suspense fallback={<EsqueletoFormProducto />}>
          <ContenidoNuevo />
        </Suspense>
      </div>
    </div>
  );
}

async function ContenidoNuevo() {
  await connection();
  const rubros = await listarRubros();
  return <FormProducto rubros={rubros} />;
}
