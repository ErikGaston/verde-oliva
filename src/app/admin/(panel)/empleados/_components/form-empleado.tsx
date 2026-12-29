'use client';

import Link from 'next/link';
import { useActionState, useId } from 'react';
import { conservarLoEscrito } from '@/lib/formulario';
import { eliminarEmpleado, guardarEmpleado, type ResultadoEmpleado } from '../acciones';
import type { EmpleadoMuestra } from '../_datos-muestra';
import type { UsuarioMuestra } from '../../usuarios/_datos-muestra';

const INICIAL: ResultadoEmpleado = { estado: 'inicial' };

export function FormEmpleado({
  empleado,
  usuarios,
}: {
  empleado?: EmpleadoMuestra;
  usuarios: UsuarioMuestra[];
}) {
  const esEdicion = empleado !== undefined;
  const id = useId();
  const [guardado, accionGuardar, guardando] = useActionState(guardarEmpleado, INICIAL);
  const [borrado, accionEliminar, eliminando] = useActionState(eliminarEmpleado, INICIAL);

  const errores = guardado.estado === 'error' ? guardado.errores : {};
  const err = (campo: string): string | undefined => errores[campo];

  return (
    <div className="flex w-full flex-1 flex-col rounded-2xl border border-line bg-surface p-7 celular:p-4">
      {esEdicion && (
        <form id={`${id}-form-eliminar-empleado`} action={accionEliminar} className="hidden">
          <input type="hidden" name="id" value={empleado.id} readOnly />
        </form>
      )}

      <form id={`${id}-form-empleado`} onReset={conservarLoEscrito} action={accionGuardar} className="grid grid-cols-2 gap-5 celular:grid-cols-1">
        {esEdicion && <input type="hidden" name="id" value={empleado.id} readOnly />}

        <div>
          <label htmlFor={`${id}-nombre`} className="text-[13px] font-semibold text-muted">Nombre</label>
          <input
            id={`${id}-nombre`}
            name="nombre"
            defaultValue={empleado?.nombre ?? ''}
            className="mt-1.5 h-[52px] w-full rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400"
          />
          {err('nombre') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('nombre')}</p>}
        </div>

        <div>
          <label htmlFor={`${id}-pin`} className="text-[13px] font-semibold text-muted">PIN de fichaje</label>
          <input
            id={`${id}-pin`}
            name="pin"
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoComplete="off"
            placeholder={esEdicion ? '••••' : '4 dígitos'}
            className="mt-1.5 h-[52px] w-full rounded-xl border border-line bg-cream px-4 text-[16px] tracking-[0.3em] outline-none focus:border-olive-400"
          />
          <p className="mt-2 text-[12.5px] text-muted">
            {esEdicion ? 'Dejalo en blanco para no cambiarlo. ' : ''}4 dígitos; lo usa para fichar entrada/salida.
          </p>
          {err('pin') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('pin')}</p>}
        </div>

        <div>
          <label htmlFor={`${id}-usuarioId`} className="text-[13px] font-semibold text-muted">Usuario del sistema</label>
          <div className="relative mt-1.5">
            <select
              id={`${id}-usuarioId`}
              name="usuarioId"
              defaultValue={empleado?.usuarioId ? String(empleado.usuarioId) : ''}
              className="h-[52px] w-full appearance-none rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400"
            >
              <option value="">Sin usuario (solo ficha)</option>
              {usuarios.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nombre}
                </option>
              ))}
            </select>
            <svg className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
          <p className="mt-2 text-[12.5px] text-muted">Opcional: solo si además entra al sistema de pedidos.</p>
          {err('usuarioId') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('usuarioId')}</p>}
        </div>

        <div>
          <span className="text-[13px] font-semibold text-muted">Estado</span>
          <label htmlFor={`${id}-activo`} className="mt-1.5 flex h-[52px] cursor-pointer items-center gap-3 rounded-xl border border-line bg-cream px-4">
            <input
              id={`${id}-activo`}
              name="activo"
              type="checkbox"
              defaultChecked={empleado?.activo ?? true}
              className="h-5 w-5 accent-olive-600"
            />
            <span className="text-[15px]">Empleado activo (puede fichar)</span>
          </label>
        </div>
      </form>

      {err('form') && (
        <p role="alert" className="mt-5 rounded-xl border border-line bg-cream px-4 py-3 text-[14px] text-terra">
          {err('form')}
        </p>
      )}
      {borrado.estado === 'error' && (
        <p role="alert" className="mt-5 rounded-xl border border-line bg-cream px-4 py-3 text-[14px] text-terra">
          {borrado.errores.form ?? 'No se pudo eliminar el empleado.'}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between border-t border-line pt-5 celular:mt-6 celular:flex-col-reverse celular:items-stretch celular:gap-3">
        {esEdicion ? (
          <button
            type="submit"
            form={`${id}-form-eliminar-empleado`}
            disabled={eliminando}
            className="flex h-12 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold text-terra celular:justify-center disabled:opacity-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13" />
            </svg>
            {eliminando ? 'Eliminando…' : 'Eliminar empleado'}
          </button>
        ) : (
          <span className="celular:hidden" />
        )}
        <div className="flex items-center gap-2.5 celular:grid celular:grid-cols-2">
          <Link
            href="/admin/empleados"
            className="grid h-12 place-items-center rounded-xl border border-line bg-surface px-6 text-[15px] font-semibold"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            form={`${id}-form-empleado`}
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
