import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { obtenerProducto } from '@/lib/db/productos';
import { listarRubros } from '@/lib/db/rubros';
import { FormProducto } from '../_components/form-producto';

export const metadata: Metadata = { title: 'Editar producto · Verde Oliva' };

export default async function EditarProductoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isInteger(idNum) || idNum <= 0) notFound();

  return (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center text-[14px] text-muted">
          Cargando producto…
        </div>
      }
    >
      <ContenidoEditar id={idNum} />
    </Suspense>
  );
}

async function ContenidoEditar({ id }: { id: number }) {
  await connection();
  const [producto, rubros] = await Promise.all([obtenerProducto(id), listarRubros()]);
  if (!producto) notFound();

  const nombreRubro =
    producto.rubroId === null
      ? 'Sin rubro'
      : (rubros.find((r) => r.id === producto.rubroId)?.nombre ?? 'Sin rubro');

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-center gap-3 px-7 pb-4 pt-6 celular:px-4 celular:pb-3 celular:pt-4">
        <Link
          href="/admin/productos"
          aria-label="Volver a productos"
          className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface celular:shrink-0"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M19 12H5M11 18l-6-6 6-6" />
          </svg>
        </Link>
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Editar producto</h1>
          <p className="text-[13px] text-muted">
            {nombreRubro} · {producto.nombre}
          </p>
        </div>
      </header>

      <div className="no-sb flex-1 overflow-y-auto px-7 pb-7 celular:px-4 celular:pb-6">
        {/* La key sale de los datos: al reabrir la pantalla recién guardada, el router
            muestra primero su copia vieja; cuando llegan los nuevos, el form arranca de cero. */}
        <FormProducto key={JSON.stringify(producto)} producto={producto} rubros={rubros} />
      </div>
    </div>
  );
}
