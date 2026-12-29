import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { FormUsuario } from '../_components/form-usuario';
import { ROL_LABEL } from '../_datos-muestra';
import { obtenerUsuario } from '@/lib/db/usuarios';

export const metadata: Metadata = { title: 'Editar usuario · Verde Oliva' };

export default async function EditarUsuarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isInteger(idNum)) notFound();

  return (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center text-[14px] text-muted">
          Cargando usuario…
        </div>
      }
    >
      <ContenidoEditar id={idNum} />
    </Suspense>
  );
}

async function ContenidoEditar({ id }: { id: number }) {
  await connection();
  const usuario = await obtenerUsuario(id);
  if (!usuario) notFound();

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-center gap-3 px-7 pb-4 pt-6 celular:px-4 celular:pb-3 celular:pt-4">
        <Link
          href="/admin/usuarios"
          aria-label="Volver a usuarios"
          className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface celular:shrink-0"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M19 12H5M11 18l-6-6 6-6" />
          </svg>
        </Link>
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Editar usuario</h1>
          <p className="text-[13px] text-muted">
            {ROL_LABEL[usuario.rol]} · {usuario.nombre}
          </p>
        </div>
      </header>

      <div className="flex flex-1 flex-col px-7 pb-7 celular:px-4 celular:pb-6">
        {/* La key sale de los datos: al reabrir la pantalla recién guardada, el router
            muestra primero su copia vieja; cuando llegan los nuevos, el form arranca de cero. */}
        <FormUsuario key={JSON.stringify(usuario)} usuario={usuario} />
      </div>
    </div>
  );
}
