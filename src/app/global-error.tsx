'use client';

import './globals.css';
import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';
import { PantallaError } from '@/components/pantalla-error';

// Último recurso: reemplaza al layout raíz si falla, por eso trae su propio documento
// y sus estilos. Sin las tipografías, que las carga ese layout.
export default function ErrorGlobal({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="es-AR">
      <body>
        <title>Error · Verde Oliva</title>
        <main className="flex min-h-dvh">
          <PantallaError error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}
