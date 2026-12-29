import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { listarProductos } from '@/lib/db/productos';
import { listarRubros } from '@/lib/db/rubros';
import { DatoEnLinea, EsqueletoProductos } from '../_components/esqueletos';
import { ListaProductos } from './_components/lista-productos';

export const metadata: Metadata = { title: 'Productos · Verde Oliva' };

// Lee los productos reales en cada pedido de página. `connection()` lo marca como
// dependiente del request (reemplaza a `export const dynamic`, incompatible con
// cacheComponents).
async function cargar() {
  await connection();
  // El catálogo es solo del administrador (decisión D2).
  const session = await auth();
  if (session?.user?.rol !== 'admin') redirect('/admin');
  const [productos, rubros] = await Promise.all([listarProductos(), listarRubros()]);
  return { productos, rubros };
}

type Datos = ReturnType<typeof cargar>;

export default function ProductosPage() {
  // Se lee una sola vez, sin esperar: el título y los botones ya se ven, y cada parte
  // espera adentro de su propio Suspense.
  const datos = cargar();

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-end justify-between px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pb-3 celular:pt-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Productos</h1>
          <p className="text-[14px] text-muted">
            <Suspense fallback={<DatoEnLinea />}>
              <Cantidades datos={datos} />
            </Suspense>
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

      <Suspense fallback={<EsqueletoProductos />}>
        <Contenido datos={datos} />
      </Suspense>
    </div>
  );
}

async function Cantidades({ datos }: { datos: Datos }) {
  const { productos } = await datos;
  const conRubro = productos.map((p) => p.rubroId).filter((id) => id !== null);
  return `${productos.length} productos · ${new Set(conRubro).size} rubros`;
}

async function Contenido({ datos }: { datos: Datos }) {
  const { productos, rubros } = await datos;
  return <ListaProductos productos={productos} rubros={rubros} />;
}
