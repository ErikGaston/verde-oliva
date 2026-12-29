import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { listarProductos } from '@/lib/db/productos';
import { listarRubros } from '@/lib/db/rubros';
import { ListaProductos } from './_components/lista-productos';

export const metadata: Metadata = { title: 'Productos · Verde Oliva' };

export default function ProductosPage() {
  // La lista se arma con los productos reales de la base en cada request. Bajo
  // cacheComponents la lectura dinámica va dentro de un límite de Suspense.
  return (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center text-[14px] text-muted">
          Cargando productos…
        </div>
      }
    >
      <ContenidoProductos />
    </Suspense>
  );
}

async function ContenidoProductos() {
  // `connection()` marca la lectura como dependiente del request (reemplaza a
  // `export const dynamic`, incompatible con cacheComponents).
  await connection();
  const [productos, rubros] = await Promise.all([listarProductos(), listarRubros()]);
  const rubrosConProductos = new Set(
    productos.map((p) => p.rubroId).filter((id): id is number => id !== null),
  ).size;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-end justify-between px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pb-3 celular:pt-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Productos</h1>
          <p className="text-[14px] text-muted">
            {productos.length} productos · {rubrosConProductos} rubros
          </p>
        </div>
        <div className="flex items-center gap-2.5 celular:grid celular:grid-cols-2">
          <Link
            href="/admin/productos/aumento"
            className="flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[14px] font-semibold celular:justify-center celular:px-2 celular:text-center celular:leading-tight"
          >
            <svg className="h-5 w-5 text-olive-600 celular:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
            Aumento por rubro
          </Link>
          <Link
            href="/admin/productos/nuevo"
            className="flex h-12 items-center gap-2 rounded-xl bg-olive-600 px-5 font-display text-[15px] font-bold text-cream celular:justify-center celular:gap-1.5 celular:px-2 celular:text-[14px] celular:text-center celular:leading-tight"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Nuevo producto
          </Link>
        </div>
      </header>

      <ListaProductos productos={productos} rubros={rubros} />
    </div>
  );
}
