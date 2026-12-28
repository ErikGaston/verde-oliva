import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { listarUsuarios } from '@/lib/db/usuarios';
import { ROL_LABEL } from './_datos-muestra';

export const metadata: Metadata = { title: 'Usuarios · Verde Oliva' };

export default function UsuariosPage() {
  return (
    <Suspense
      fallback={
        <div className="grid h-full place-items-center text-[14px] text-muted">
          Cargando usuarios…
        </div>
      }
    >
      <ContenidoUsuarios />
    </Suspense>
  );
}

async function ContenidoUsuarios() {
  await connection();
  // Gestionar usuarios es solo para administradores (igual que las acciones).
  const session = await auth();
  if (session?.user?.rol !== 'admin') redirect('/admin');

  const usuarios = await listarUsuarios();
  const admins = usuarios.filter((u) => u.rol === 'admin').length;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-end justify-between px-7 pb-4 pt-6">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Usuarios</h1>
          <p className="text-[14px] text-muted">
            Quién puede entrar al admin. {usuarios.length} usuarios · {admins}{' '}
            {admins === 1 ? 'administrador' : 'administradores'}.
          </p>
        </div>
        <Link
          href="/admin/usuarios/nuevo"
          className="flex h-12 items-center gap-2 rounded-xl bg-olive-600 px-5 font-display text-[15px] font-bold text-cream"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Nuevo usuario
        </Link>
      </header>

      <div className="flex flex-1 flex-col px-7 pb-6">
        <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="grid grid-cols-[1fr_1fr_180px_90px] gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted">
            <span>Nombre</span>
            <span>Email</span>
            <span>Rol</span>
            <span className="text-right">Editar</span>
          </div>

          <div className="flex-1 overflow-y-auto">
            {usuarios.length === 0 ? (
              <p className="px-5 py-10 text-center text-[15px] text-muted">
                Todavía no hay usuarios cargados.
              </p>
            ) : (
              usuarios.map((u, i) => (
                <div
                  key={u.id}
                  className={`grid grid-cols-[1fr_1fr_180px_90px] items-center gap-2 px-5 py-3.5 text-[14px] hover:bg-cream ${
                    i < usuarios.length - 1 ? 'border-b border-line' : ''
                  }`}
                >
                  <span className="flex items-center gap-3 font-semibold">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-olive-100 font-bold text-olive-700">
                      {u.nombre.trim().charAt(0).toUpperCase()}
                    </span>
                    {u.nombre}
                  </span>
                  <span className="text-muted">{u.email}</span>
                  <span>
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-[12.5px] font-semibold ${
                        u.rol === 'admin' ? 'bg-olive-600 text-cream' : 'bg-olive-100 text-olive-700'
                      }`}
                    >
                      {ROL_LABEL[u.rol]}
                    </span>
                  </span>
                  <span className="text-right">
                    <Link
                      href={`/admin/usuarios/${u.id}`}
                      aria-label={`Editar ${u.nombre}`}
                      className="inline-grid h-9 w-9 place-items-center rounded-lg border border-line bg-cream"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M12 20h9M16 4l4 4L8 20H4v-4L16 4Z" />
                      </svg>
                    </Link>
                  </span>
                </div>
              ))
            )}
          </div>

          <p className="border-t border-line px-5 py-3 text-[12.5px] text-muted">
            Solo un administrador ve esta pantalla. Los operadores cargan pedidos pero no gestionan usuarios.
          </p>
        </div>
      </div>
    </div>
  );
}
