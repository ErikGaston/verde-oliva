import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FormUsuario } from '../_components/form-usuario';
import { ROL_LABEL, usuarioMuestraPorId } from '../_datos-muestra';

export const metadata: Metadata = { title: 'Editar usuario · Verde Oliva' };

export default async function EditarUsuarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const usuario = usuarioMuestraPorId(Number(id));
  if (!usuario) notFound();

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-center gap-3 px-7 pb-4 pt-6">
        <Link
          href="/admin/usuarios"
          aria-label="Volver a usuarios"
          className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface"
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

      <div className="flex flex-1 flex-col px-7 pb-7">
        <FormUsuario usuario={usuario} />
      </div>
    </div>
  );
}
