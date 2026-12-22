import type { Metadata } from 'next';
import Link from 'next/link';
import { AumentoRubro } from '../_components/aumento-rubro';
import { PRODUCTOS_MUESTRA, RUBROS_MUESTRA } from '../_datos-muestra';

export const metadata: Metadata = { title: 'Aumento por rubro · Verde Oliva' };

export default function AumentoPage() {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-center gap-3 px-7 pb-4 pt-6">
        <Link
          href="/admin/productos"
          aria-label="Volver a productos"
          className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface"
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

      {/* ⚠️ Datos de muestra — hasta la capa de datos real (VO-1). */}
      <div className="no-sb flex-1 overflow-y-auto px-7 pb-7">
        <AumentoRubro productos={PRODUCTOS_MUESTRA} rubros={RUBROS_MUESTRA} />
      </div>
    </div>
  );
}
