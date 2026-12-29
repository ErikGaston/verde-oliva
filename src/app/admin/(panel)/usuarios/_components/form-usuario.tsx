'use client';

import Link from 'next/link';
import { useActionState, useId } from 'react';
import { conservarLoEscrito } from '@/lib/formulario';
import { guardarUsuario, eliminarUsuario, type ResultadoUsuario } from '../acciones';
import type { UsuarioMuestra } from '../_datos-muestra';

const INICIAL: ResultadoUsuario = { estado: 'inicial' };

export function FormUsuario({ usuario }: { usuario?: UsuarioMuestra }) {
  const esEdicion = usuario !== undefined;
  const id = useId();
  const [guardado, accionGuardar, guardando] = useActionState(guardarUsuario, INICIAL);
  const [borrado, accionEliminar, eliminando] = useActionState(eliminarUsuario, INICIAL);

  const errores = guardado.estado === 'error' ? guardado.errores : {};
  const err = (campo: string): string | undefined => errores[campo];

  return (
    <div className="flex w-full flex-1 flex-col rounded-2xl border border-line bg-surface p-7 celular:p-4">
      {esEdicion && (
        <form id={`${id}-form-eliminar-usuario`} action={accionEliminar} className="hidden">
          <input type="hidden" name="id" value={usuario.id} readOnly />
        </form>
      )}

      <form id={`${id}-form-usuario`} onReset={conservarLoEscrito} action={accionGuardar} className="grid grid-cols-2 gap-5 celular:grid-cols-1">
        {esEdicion && <input type="hidden" name="id" value={usuario.id} readOnly />}

        <div>
          <label htmlFor={`${id}-nombre`} className="text-[13px] font-semibold text-muted">Nombre</label>
          <input
            id={`${id}-nombre`}
            name="nombre"
            defaultValue={usuario?.nombre ?? ''}
            className="mt-1.5 h-[52px] w-full rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400"
          />
          {err('nombre') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('nombre')}</p>}
        </div>

        <div>
          <label htmlFor={`${id}-email`} className="text-[13px] font-semibold text-muted">Email</label>
          <input
            id={`${id}-email`}
            name="email"
            inputMode="email"
            defaultValue={usuario?.email ?? ''}
            className="mt-1.5 h-[52px] w-full rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400"
          />
          {err('email') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('email')}</p>}
        </div>

        <div>
          <label htmlFor={`${id}-password`} className="text-[13px] font-semibold text-muted">Contraseña</label>
          <input
            id={`${id}-password`}
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder={esEdicion ? '••••••••' : ''}
            className="mt-1.5 h-[52px] w-full rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400"
          />
          <p className="mt-2 text-[12.5px] text-muted">
            {esEdicion ? 'Dejala en blanco para no cambiarla. ' : ''}Mínimo 8 caracteres.
          </p>
          {err('password') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('password')}</p>}
        </div>

        <div>
          <label htmlFor={`${id}-rol`} className="text-[13px] font-semibold text-muted">Rol</label>
          <div className="relative mt-1.5">
            <select
              id={`${id}-rol`}
              name="rol"
              defaultValue={usuario?.rol ?? 'operador'}
              className="h-[52px] w-full appearance-none rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400"
            >
              <option value="operador">Operador</option>
              <option value="admin">Administrador</option>
            </select>
            <svg className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
          <p className="mt-2 text-[12.5px] text-muted">El administrador gestiona todo; el operador carga pedidos.</p>
          {err('rol') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('rol')}</p>}
        </div>
      </form>

      {err('form') && (
        <p role="alert" className="mt-5 rounded-xl border border-line bg-cream px-4 py-3 text-[14px] text-terra">
          {err('form')}
        </p>
      )}
      {borrado.estado === 'error' && (
        <p role="alert" className="mt-5 rounded-xl border border-line bg-cream px-4 py-3 text-[14px] text-terra">
          {borrado.errores.form ?? 'No se pudo eliminar el usuario.'}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between border-t border-line pt-5 celular:mt-6 celular:flex-col-reverse celular:items-stretch celular:gap-3">
        {esEdicion ? (
          <button
            type="submit"
            form={`${id}-form-eliminar-usuario`}
            disabled={eliminando}
            className="flex h-12 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold text-terra celular:justify-center disabled:opacity-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13" />
            </svg>
            {eliminando ? 'Eliminando…' : 'Eliminar usuario'}
          </button>
        ) : (
          <span className="celular:hidden" />
        )}
        <div className="flex items-center gap-2.5 celular:grid celular:grid-cols-2">
          <Link
            href="/admin/usuarios"
            className="grid h-12 place-items-center rounded-xl border border-line bg-surface px-6 text-[15px] font-semibold"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            form={`${id}-form-usuario`}
            disabled={guardando}
            className="h-12 rounded-xl bg-olive-600 px-7 font-display text-[15px] font-bold text-cream disabled:opacity-50"
          >
            {guardando ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
}
