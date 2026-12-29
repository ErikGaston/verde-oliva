import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { listarProductos } from '@/lib/db/productos';
import { listarRubros } from '@/lib/db/rubros';
import { AumentoRubro } from '../_components/aumento-rubro';

export const metadata: Metadata = { title: 'Aumento por rubro · Verde Oliva' };

export default function AumentoPage() {
  // Lee los productos y rubros reales en cada request. Bajo cacheComponents la
  // lectura dinámica va dentro de un límite de Suspense.
  return (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center text-[14px] text-muted">
          Cargando…
        </div>
      }
    >
      <ContenidoAumento />
    </Suspense>
  );
}

async function ContenidoAumento() {
  // `connection()` marca la lectura como dependiente del request (reemplaza a
  // `export const dynamic`, incompatible con cacheComponents).
  await connection();
  const [productos, rubros] = await Promise.all([listarProductos(), listarRubros()]);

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
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Aumento por rubro</h1>
          <p className="text-[13px] text-muted">Subí el precio a todos los productos de una categoría de una vez.</p>
        </div>
      </header>

      <div className="no-sb flex-1 overflow-y-auto px-7 pb-7 celular:px-4 celular:pb-6">
        <AumentoRubro productos={productos} rubros={rubros} />
      </div>
    </div>
  );
}
