import Link from 'next/link';
import { AvisoPantalla, botonPrincipal } from '@/components/aviso-pantalla';

// La muestran las pantallas de detalle cuando el registro no existe (`notFound()`).
export default function NoEncontradoEnElPanel() {
  return (
    <AvisoPantalla
      titulo="No lo encontramos"
      acciones={
        <Link href="/admin" className={botonPrincipal}>
          Ir al inicio
        </Link>
      }
    >
      <p>Puede que lo hayan borrado desde otra terminal o que el link esté mal.</p>
    </AvisoPantalla>
  );
}
