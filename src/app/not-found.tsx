import type { Metadata } from 'next';
import Link from 'next/link';
import { AvisoPantalla, botonPrincipal } from '@/components/aviso-pantalla';

export const metadata: Metadata = { title: 'Página no encontrada · Verde Oliva' };

export default function NoEncontrada() {
  return (
    <main className="flex min-h-dvh">
      <AvisoPantalla
        titulo="Esta página no existe"
        acciones={
          <Link href="/" className={botonPrincipal}>
            Ir al inicio
          </Link>
        }
      >
        <p>Puede que el link esté mal escrito o que la página ya no esté.</p>
      </AvisoPantalla>
    </main>
  );
}
