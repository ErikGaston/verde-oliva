import Link from 'next/link';
import type { ReactNode } from 'react';

/** Encabezado de las pantallas de alta y edición: volver, título y una línea debajo. */
export function EncabezadoVolver({
  href,
  volverA,
  titulo,
  children,
}: {
  href: string;
  volverA: string;
  titulo: string;
  children: ReactNode;
}) {
  return (
    <header className="flex items-center gap-3 px-7 pb-4 pt-6 celular:px-4 celular:pb-3 celular:pt-4">
      <Link
        href={href}
        aria-label={`Volver a ${volverA}`}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-surface"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </svg>
      </Link>
      <div className="min-w-0">
        <h1 className="font-display text-[26px] font-extrabold tracking-tight">{titulo}</h1>
        <p className="text-[13px] text-muted">{children}</p>
      </div>
    </header>
  );
}
