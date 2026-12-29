'use client';

import { useTransition, type ReactNode } from 'react';
import { AvisoPantalla, botonPrincipal } from './aviso-pantalla';

// Next le pone un `digest` a los errores del servidor: con ese código se encuentra el
// detalle en el log. El mensaje original no viaja al navegador.
function codigoDe(error: unknown): string | null {
  if (typeof error !== 'object' || error === null || !('digest' in error)) return null;
  return typeof error.digest === 'string' ? error.digest : null;
}

/** Contenido de los `error.tsx`. `retry` vuelve a pedir los datos y a dibujar la pantalla. */
export function PantallaError({
  error,
  retry,
  children,
}: {
  error: unknown;
  retry: () => void;
  children?: ReactNode;
}) {
  const [reintentando, iniciar] = useTransition();
  const codigo = codigoDe(error);

  return (
    <AvisoPantalla
      titulo="No se pudo cargar esta pantalla"
      acciones={
        <>
          <button
            type="button"
            onClick={() => iniciar(() => retry())}
            disabled={reintentando}
            className={botonPrincipal}
          >
            {reintentando ? 'Probando…' : 'Probar de nuevo'}
          </button>
          {children}
        </>
      }
    >
      <p role="alert">
        Puede ser un corte de conexión. Probá de nuevo en unos segundos.
        {codigo ? <span className="mt-1 block text-[12.5px]">Código: {codigo}</span> : null}
      </p>
    </AvisoPantalla>
  );
}
