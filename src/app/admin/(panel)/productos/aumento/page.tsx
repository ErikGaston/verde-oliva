import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { listarProductos } from '@/lib/db/productos';
import { listarRubros } from '@/lib/db/rubros';
import { EncabezadoVolver } from '../../_components/encabezado-volver';
import { EsqueletoAumento } from '../../_components/esqueletos';
import { AumentoRubro } from '../_components/aumento-rubro';

export const metadata: Metadata = { title: 'Aumento por rubro · Verde Oliva' };

export default function AumentoPage() {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <EncabezadoVolver href="/admin/productos" volverA="productos" titulo="Aumento por rubro">
        Subí el precio a todos los productos de una categoría de una vez.
      </EncabezadoVolver>

      <div className="no-sb flex-1 overflow-y-auto px-7 pb-7 celular:px-4 celular:pb-6">
        <Suspense fallback={<EsqueletoAumento />}>
          <ContenidoAumento />
        </Suspense>
      </div>
    </div>
  );
}

async function ContenidoAumento() {
  await connection();
  const [productos, rubros] = await Promise.all([listarProductos(), listarRubros()]);
  return <AumentoRubro productos={productos} rubros={rubros} />;
}
