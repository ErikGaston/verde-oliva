import type { Metadata } from 'next';
import Link from 'next/link';
import { ListaProductos } from './_components/lista-productos';
import { PRODUCTOS_MUESTRA, RUBROS_MUESTRA } from './_datos-muestra';

export const metadata: Metadata = { title: 'Productos · Verde Oliva' };

export default function ProductosPage() {
  const productos = PRODUCTOS_MUESTRA;
  const rubrosConProductos = new Set(
    productos.map((p) => p.rubroId).filter((id): id is number => id !== null),
  ).size;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-end justify-between px-7 pb-4 pt-6">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Productos</h1>
          <p className="text-[14px] text-muted">
            {productos.length} productos · {rubrosConProductos} rubros
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/productos/aumento"
            className="flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[14px] font-semibold"
          >
            <svg className="h-5 w-5 text-olive-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
            Aumento por rubro
          </Link>
          <Link
            href="/admin/productos/nuevo"
            className="flex h-12 items-center gap-2 rounded-xl bg-olive-600 px-5 font-display text-[15px] font-bold text-cream"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Nuevo producto
          </Link>
        </div>
      </header>

      {/* ⚠️ Datos de muestra — hasta la capa de datos real (VO-1). */}
      <ListaProductos productos={productos} rubros={RUBROS_MUESTRA} />
    </div>
  );
}
