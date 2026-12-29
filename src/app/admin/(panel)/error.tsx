'use client';

import Link from 'next/link';
import { botonSecundario } from '@/components/aviso-pantalla';
import { PantallaError } from '@/components/pantalla-error';

// Si falla una pantalla del panel, el menú sigue a la vista y se puede ir a otra.
export default function ErrorDelPanel({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <PantallaError error={error} retry={retry}>
      <Link href="/admin" className={botonSecundario}>
        Ir al inicio
      </Link>
    </PantallaError>
  );
}
