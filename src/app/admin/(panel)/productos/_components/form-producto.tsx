'use client';

import Link from 'next/link';
import { useActionState, useId, useState } from 'react';
import { precioCorto } from '@/lib/dinero';
import { conservarLoEscrito } from '@/lib/formulario';
import { guardarProducto, eliminarProducto, type ResultadoProducto } from '../acciones';
import type { ProductoAdmin } from '@/lib/db/productos';
import type { Rubro } from '@/lib/rubros/rubros';

const INICIAL: ResultadoProducto = { estado: 'inicial' };

function precioEnPesos(centavos: number): string {
  // "6.800" / "6.800,50" — sin el símbolo, para precargar el input.
  return precioCorto(centavos).replace('$', '');
}

export function FormProducto({
  producto,
  rubros,
}: {
  producto?: ProductoAdmin;
  rubros: readonly Rubro[];
}) {
  const esEdicion = producto !== undefined;
  const id = useId();
  const [guardado, accionGuardar, guardando] = useActionState(guardarProducto, INICIAL);
  const [borrado, accionEliminar, eliminando] = useActionState(eliminarProducto, INICIAL);
  const [disponible, setDisponible] = useState(producto?.disponible ?? true);

  const errores = guardado.estado === 'error' ? guardado.errores : {};
  const err = (campo: string): string | undefined => errores[campo];

  return (
    <div className="max-w-[760px] rounded-2xl border border-line bg-surface p-7 celular:p-4">
      {/* Form separado para la baja (sin anidar): el botón lo referencia por id. */}
      {esEdicion && (
        <form id={`${id}-form-eliminar`} action={accionEliminar} className="hidden">
          <input type="hidden" name="id" value={producto.id} readOnly />
        </form>
      )}

      <form id={`${id}-form-producto`} onReset={conservarLoEscrito} action={accionGuardar} className="space-y-5">
        {esEdicion && <input type="hidden" name="id" value={producto.id} readOnly />}
        <div>
          <label htmlFor={`${id}-nombre`} className="text-[13px] font-semibold text-muted">
            Nombre del producto
          </label>
          <input
            id={`${id}-nombre`}
            name="nombre"
            defaultValue={producto?.nombre ?? ''}
            className="mt-1.5 h-13 w-full rounded-xl border border-line bg-cream px-4 py-3.5 text-[16px] outline-none focus:border-olive-400"
          />
          {err('nombre') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('nombre')}</p>}
        </div>

        <div className="grid grid-cols-2 gap-5 celular:grid-cols-1">
          <div>
            <label htmlFor={`${id}-rubroId`} className="text-[13px] font-semibold text-muted">Rubro</label>
            <div className="relative mt-1.5">
              <select
                id={`${id}-rubroId`}
                name="rubroId"
                defaultValue={producto?.rubroId ?? ''}
                className="h-[52px] w-full appearance-none rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400"
              >
                <option value="">Sin rubro</option>
                {rubros.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}{r.activo ? '' : ' (inactivo)'}
                  </option>
                ))}
              </select>
              <svg className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </div>
          <div>
            <label htmlFor={`${id}-precio`} className="text-[13px] font-semibold text-muted">Precio</label>
            <div className="mt-1.5 flex h-[52px] items-center rounded-xl border border-line bg-cream px-4 focus-within:border-olive-400">
              <span className="mr-1 text-[16px] font-semibold text-muted">$</span>
              <input
                id={`${id}-precio`}
                name="precio"
                inputMode="numeric"
                defaultValue={producto ? precioEnPesos(producto.precioCentavos) : ''}
                className="flex-1 bg-transparent text-[16px] font-semibold outline-none celular:min-w-0"
              />
            </div>
            {err('precioCentavos') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('precioCentavos')}</p>}
            {err('precio') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('precio')}</p>}
          </div>
        </div>

        <div>
          <label htmlFor={`${id}-descripcion`} className="text-[13px] font-semibold text-muted">
            Descripción <span className="font-normal text-muted/70">(se ve en el menú público)</span>
          </label>
          <textarea
            id={`${id}-descripcion`}
            name="descripcion"
            rows={2}
            defaultValue={producto?.descripcion ?? ''}
            className="mt-1.5 w-full resize-none rounded-xl border border-line bg-cream px-4 py-3 text-[15px] outline-none focus:border-olive-400 celular:text-[16px]"
          />
          {err('descripcion') && <p role="alert" className="mt-1 text-[13px] text-terra">{err('descripcion')}</p>}
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-cream px-4 py-3.5 celular:gap-3">
          <span>
            <span className="block text-[15px] font-semibold">Disponible</span>
            <span className="block text-[12.5px] text-muted">Si está apagado, no aparece en el menú público.</span>
          </span>
          <input
            type="checkbox"
            name="disponible"
            className="sr-only"
            checked={disponible}
            onChange={(e) => setDisponible(e.target.checked)}
          />
          <span
            className={`flex h-8 w-14 items-center rounded-full p-1 celular:shrink-0 ${disponible ? 'justify-end bg-olive-500' : 'justify-start bg-line'}`}
          >
            <span className="h-6 w-6 rounded-full bg-white shadow" />
          </span>
        </label>
      </form>

      {err('form') && (
        <p role="alert" className="mt-5 rounded-xl border border-line bg-cream px-4 py-3 text-[14px] text-terra">
          {err('form')}
        </p>
      )}
      {borrado.estado === 'error' && (
        <p role="alert" className="mt-5 rounded-xl border border-line bg-cream px-4 py-3 text-[14px] text-terra">
          {borrado.errores.form ?? 'No se pudo eliminar el producto.'}
        </p>
      )}

      <div className="mt-7 flex items-center justify-between border-t border-line pt-5 celular:mt-6 celular:flex-col-reverse celular:items-stretch celular:gap-3">
        {esEdicion ? (
          <button
            type="submit"
            form={`${id}-form-eliminar`}
            disabled={eliminando}
            className="flex h-12 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold text-terra celular:justify-center disabled:opacity-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13" />
            </svg>
            {eliminando ? 'Eliminando…' : 'Eliminar producto'}
          </button>
        ) : (
          <span className="celular:hidden" />
        )}
        <div className="flex items-center gap-2.5 celular:grid celular:grid-cols-2">
          <Link
            href="/admin/productos"
            className="grid h-12 place-items-center rounded-xl border border-line bg-surface px-6 text-[15px] font-semibold"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            form={`${id}-form-producto`}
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
