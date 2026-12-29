'use client';

import { PantallaError } from '@/components/pantalla-error';

// Menú público, fichaje, login y lo que falle por fuera de una pantalla del panel.
export default function ErrorDeLaApp({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex min-h-dvh">
      <PantallaError error={error} retry={retry} />
    </main>
  );
}
