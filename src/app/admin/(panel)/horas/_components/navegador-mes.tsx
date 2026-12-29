import Link from 'next/link';
import { MESES, moverMes, type Mes } from '@/lib/rrhh/mes';
import { FlechaDeLink, TextoDeLink } from './link-en-espera';

function hrefMes({ anio, mes }: Mes): string {
  return `/admin/horas?anio=${anio}&mes=${mes}`;
}

/** Mes a la vista, con los vecinos y el Excel. El mes lo maneja la URL. */
export function NavegadorMes({ mes, mesActual }: { mes: Mes; mesActual: Mes }) {
  return (
    <div className="flex items-center gap-2 celular:flex-wrap">
      {/* Navegador de mes (por URL) */}
      <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1 celular:w-full celular:justify-between">
        <Link
          href={hrefMes(moverMes(mes, -1))}
          aria-label="Mes anterior"
          className="grid h-11 w-11 place-items-center rounded-lg hover:bg-cream"
        >
          <FlechaDeLink trazo="M15 18l-6-6 6-6" />
        </Link>
        <span className="min-w-[150px] text-center font-display text-[16px] font-bold">
          {MESES[mes.mes - 1]} {mes.anio}
        </span>
        <Link
          href={hrefMes(moverMes(mes, 1))}
          aria-label="Mes siguiente"
          className="grid h-11 w-11 place-items-center rounded-lg hover:bg-cream"
        >
          <FlechaDeLink trazo="M9 18l6-6-6-6" />
        </Link>
      </div>
      <Link
        href={hrefMes(mesActual)}
        className="grid h-12 place-items-center rounded-xl border border-line bg-surface px-4 font-display text-[14px] font-bold hover:bg-cream celular:whitespace-nowrap"
      >
        <TextoDeLink>Este mes</TextoDeLink>
      </Link>

      {/* Export a .xlsx: descarga directa desde el route handler (verifica admin). */}
      <a
        href={`/admin/horas/export?anio=${mes.anio}&mes=${mes.mes}`}
        className="flex h-12 items-center gap-2 rounded-xl bg-olive-600 px-5 font-display text-[15px] font-bold text-cream hover:bg-olive-700 celular:flex-1 celular:justify-center celular:px-3 celular:whitespace-nowrap"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
        </svg>
        Exportar a Excel
      </a>
    </div>
  );
}
