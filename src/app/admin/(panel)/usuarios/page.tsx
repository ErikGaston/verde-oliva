import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { listarUsuarios } from '@/lib/db/usuarios';
import { DatoEnLinea, EsqueletoPersonas } from '../_components/esqueletos';
import { ROL_LABEL } from './_datos-muestra';

export const metadata: Metadata = { title: 'Usuarios · Verde Oliva' };

async function cargar() {
  await connection();
  // Gestionar usuarios es solo para administradores (igual que las acciones).
  const session = await auth();
  if (session?.user?.rol !== 'admin') redirect('/admin');
  return listarUsuarios();
}

type Datos = ReturnType<typeof cargar>;

export default function UsuariosPage() {
  // Se lee una sola vez, sin esperar: el título y el botón ya se ven, y cada parte
  // espera adentro de su propio Suspense.
  const datos = cargar();

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-end justify-between px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pb-3 celular:pt-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Usuarios</h1>
          <p className="text-[14px] text-muted">
            Quién puede entrar al admin.{' '}
            <Suspense fallback={<DatoEnLinea />}>
              <Cantidades datos={datos} />
            </Suspense>
          </p>
        </div>
        <Link
          href="/admin/usuarios/nuevo"
          className="flex h-12 items-center gap-2 rounded-xl bg-olive-600 px-5 font-display text-[15px] font-bold text-cream celular:justify-center"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Nuevo usuario
        </Link>
      </header>

      <Suspense fallback={<EsqueletoPersonas etiqueta="Cargando usuarios" />}>
        <Contenido datos={datos} />
      </Suspense>
    </div>
  );
}

async function Cantidades({ datos }: { datos: Datos }) {
  const usuarios = await datos;
  const admins = usuarios.filter((u) => u.rol === 'admin').length;
  return `${usuarios.length} usuarios · ${admins} ${admins === 1 ? 'administrador' : 'administradores'}.`;
}

async function Contenido({ datos }: { datos: Datos }) {
  const usuarios = await datos;
  return (
    <div className="flex flex-1 flex-col px-7 pb-6 celular:px-4">
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="grid grid-cols-[1fr_1fr_180px_90px] gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted celular:hidden">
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
                className={`grid grid-cols-[1fr_1fr_180px_90px] items-center gap-2 px-5 py-3.5 text-[14px] hover:bg-cream celular:grid-cols-[minmax(0,1fr)_auto] celular:gap-x-3 celular:gap-y-1 celular:px-4 ${
                  i < usuarios.length - 1 ? 'border-b border-line' : ''
                }`}
              >
                <span className="flex items-center gap-3 font-semibold">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-olive-100 font-bold text-olive-700 celular:shrink-0">
                    {u.nombre.trim().charAt(0).toUpperCase()}
                  </span>
                  {u.nombre}
                </span>
                <span className="text-muted celular:col-start-1 celular:row-start-2 celular:pl-12 celular:break-all">{u.email}</span>
                <span className="celular:col-start-1 celular:row-start-3 celular:pl-12">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-[12.5px] font-semibold ${
                      u.rol === 'admin' ? 'bg-olive-600 text-cream' : 'bg-olive-100 text-olive-700'
                    }`}
                  >
                    {ROL_LABEL[u.rol]}
                  </span>
                </span>
                <span className="text-right celular:col-start-2 celular:row-start-1 celular:row-span-3">
                  <Link
                    href={`/admin/usuarios/${u.id}`}
                    aria-label={`Editar ${u.nombre}`}
                    className="inline-grid h-9 w-9 place-items-center rounded-lg border border-line bg-cream celular:h-11 celular:w-11"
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
  );
}
