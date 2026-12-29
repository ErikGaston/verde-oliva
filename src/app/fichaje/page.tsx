import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { Bloque, Esqueleto } from '@/components/esqueleto';
import { proximaAccion } from '@/lib/rrhh/fichaje';
import { listarEstadoFichaje } from '@/lib/db/fichajes';
import { KioscoFichaje, type EmpleadoConProxima } from './_components/kiosco-fichaje';

export const metadata: Metadata = {
  title: 'Fichaje · Verde Oliva',
  robots: { index: false, follow: false },
};

async function ContenidoFichaje() {
  // Lee la base en request time (fuera del prerender, compatible con cacheComponents).
  await connection();
  const empleados = await listarEstadoFichaje();
  // El estado (próxima acción) lo deriva el servidor de la última marca real de
  // cada empleado; el kiosco solo lo muestra. El registro igual lo decide de nuevo
  // la acción en el servidor, así que esto es un cartel, no la fuente de verdad.
  const conProxima: EmpleadoConProxima[] = empleados.map((e) => ({
    id: e.id,
    nombre: e.nombre,
    proxima: proximaAccion(e.ultimaMarca ? [e.ultimaMarca] : []),
  }));
  return <KioscoFichaje empleados={conProxima} />;
}

// La pantalla de elegir el nombre, con los lugares de los empleados todavía vacíos.
function EsqueletoFichaje() {
  return (
    <div className="flex min-h-dvh flex-col bg-cream p-8">
      <header className="mb-8 text-center">
        <h1 className="font-display text-[34px] font-extrabold tracking-tight text-ink">Fichaje</h1>
        <p className="mt-1 text-[16px] text-muted">Tocá tu nombre para marcar entrada o salida.</p>
      </header>
      <Esqueleto
        etiqueta="Cargando empleados"
        className="m-auto grid w-full max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3"
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-surface p-4"
          >
            <Bloque className="h-12 w-12 rounded-full" />
            <Bloque className="h-5 w-24" />
          </div>
        ))}
      </Esqueleto>
    </div>
  );
}

export default function FichajePage() {
  return (
    <Suspense fallback={<EsqueletoFichaje />}>
      <ContenidoFichaje />
    </Suspense>
  );
}
