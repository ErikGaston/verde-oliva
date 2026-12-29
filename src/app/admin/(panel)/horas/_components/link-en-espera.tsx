'use client';

import { useLinkStatus } from 'next/link';
import type { ReactNode } from 'react';
import { Girando } from '@/components/girando';

// Al cambiar de mes, el reporte anterior sigue a la vista hasta que llega el nuevo:
// el link tocado avisa que está cargando, sin cambiar de tamaño. Van adentro de un <Link>.

export function FlechaDeLink({ trazo }: { trazo: string }) {
  const { pending } = useLinkStatus();
  if (pending) return <Girando className="h-5 w-5" />;
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
      <path d={trazo} />
    </svg>
  );
}

export function TextoDeLink({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus();
  return <span className={pending ? 'opacity-50' : undefined}>{children}</span>;
}
