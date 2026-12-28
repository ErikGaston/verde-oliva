import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { proximaAccion } from '@/lib/rrhh/fichaje';
import { listarEstadoFichaje } from '@/lib/db/fichajes';
import { KioscoFichaje, type EmpleadoConProxima } from './_components/kiosco-fichaje';

export const metadata: Metadata = { title: 'Fichaje · Verde Oliva' };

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

export default function FichajePage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center bg-cream p-8">
          <p className="text-[16px] text-muted">Cargando…</p>
        </div>
      }
    >
      <ContenidoFichaje />
    </Suspense>
  );
}
