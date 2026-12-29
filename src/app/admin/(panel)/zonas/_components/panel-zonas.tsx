'use client';

import { useActionState, useId, useRef, useState, type ComponentProps } from 'react';
import { precioCorto } from '@/lib/dinero';
import { conservarLoEscrito } from '@/lib/formulario';
import { llevarAlFormEnCelular } from '../../_components/llevar-al-form';
import { cambiarActivaZona, eliminarZona, guardarZona, type ResultadoZona } from '../acciones';
import type { ZonaAdmin } from '@/lib/db/zonas';

const estadoInicial: ResultadoZona = { estado: 'inicial' };

function PinIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
      <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function EditIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
      <path d="M12 20h9M16 4l4 4L8 20H4v-4L16 4Z" />
    </svg>
  );
}

function TrashIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13" />
    </svg>
  );
}

function PlusIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function PanelZonas({ zonas }: { zonas: ZonaAdmin[] }) {
  const id = useId();
  const [estado, action, pendiente] = useActionState(guardarZona, estadoInicial);
  const [estadoBaja, accionBaja, eliminando] = useActionState(eliminarZona, estadoInicial);
  const [estadoActiva, accionActiva, cambiandoActiva] = useActionState(
    cambiarActivaZona,
    estadoInicial,
  );
  const [editando, setEditando] = useState<ZonaAdmin | null>(null);
  const formRef = useRef<HTMLElement>(null);
  // `gen` sube con cada guardado exitoso para remontar (limpiar) los inputs,
  // tanto en alta como en edición.
  const [gen, setGen] = useState(0);
  const [estadoPrevio, setEstadoPrevio] = useState(estado);

  const errores = estado.estado === 'error' ? estado.errores : {};
  const errorBaja = estadoBaja.estado === 'error' ? estadoBaja.errores.form : undefined;
  const errorActiva = estadoActiva.estado === 'error' ? estadoActiva.errores.form : undefined;

  // Ajuste de estado en el render (patrón de React, sin useEffect): al guardar
  // bien, el server revalida y manda la lista nueva; acá volvemos el form a
  // "Nueva zona" y forzamos la limpieza de los campos.
  if (estado !== estadoPrevio) {
    setEstadoPrevio(estado);
    if (estado.estado === 'ok') {
      setGen((g) => g + 1);
      if (editando !== null) setEditando(null);
    }
  }

  return (
    <div className="no-sb grid flex-1 grid-cols-[1fr_380px] gap-5 overflow-y-auto px-7 pb-7 celular:grid-cols-1 celular:content-start celular:gap-4 celular:px-4 celular:pb-6">
      {/* Listado de zonas */}
      <section className="h-fit overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="grid grid-cols-[1fr_130px_80px_100px] gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted celular:hidden">
          <span>Zona</span>
          <span className="text-right">Precio de envío</span>
          <span className="text-center">Activa</span>
          <span className="text-right">Acciones</span>
        </div>

        {zonas.length === 0 ? (
          <p className="px-5 py-10 text-center text-[15px] text-muted">
            Todavía no cargaste zonas de envío.
          </p>
        ) : (
          zonas.map((z, i) => (
            <div
              key={z.id}
              className={`grid grid-cols-[1fr_130px_80px_100px] items-center gap-2 px-5 py-3.5 text-[15px] hover:bg-cream celular:grid-cols-[minmax(0,1fr)_auto_auto] celular:gap-x-3 celular:gap-y-0.5 celular:px-4 celular:py-3 ${
                i < zonas.length - 1 ? 'border-b border-line' : ''
              } ${z.activa ? '' : 'opacity-60'}`}
            >
              <span className="flex items-center gap-2.5 font-semibold">
                <PinIcon className="h-5 w-5 text-olive-500 celular:shrink-0" />
                {z.nombre}
              </span>
              <span className="text-right font-display font-bold celular:col-start-1 celular:row-start-2 celular:pl-[30px] celular:text-left">
                {precioCorto(z.costoEnvioCentavos)}
              </span>
              <form
                action={accionActiva}
                className="flex justify-center celular:col-start-2 celular:row-start-1 celular:row-span-2"
              >
                <input type="hidden" name="id" value={z.id} readOnly />
                <input type="hidden" name="activa" value={z.activa ? '0' : '1'} readOnly />
                <button
                  type="submit"
                  role="switch"
                  aria-checked={z.activa}
                  aria-label={`${z.activa ? 'Desactivar' : 'Activar'} ${z.nombre}`}
                  disabled={cambiandoActiva}
                  className={`flex h-8 w-14 items-center rounded-full p-1 disabled:opacity-60 ${
                    z.activa ? 'justify-end bg-olive-500' : 'justify-start bg-line'
                  }`}
                >
                  <span className="h-6 w-6 rounded-full bg-white shadow" />
                </button>
              </form>
              <span className="flex justify-end gap-1.5 celular:col-start-3 celular:row-start-1 celular:row-span-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditando(z);
                    llevarAlFormEnCelular(formRef.current);
                  }}
                  aria-label={`Editar ${z.nombre}`}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-cream celular:h-11 celular:w-11"
                >
                  <EditIcon className="h-4 w-4" />
                </button>
                <form action={accionBaja}>
                  <input type="hidden" name="id" value={z.id} readOnly />
                  <button
                    type="submit"
                    disabled={eliminando}
                    aria-label={`Eliminar ${z.nombre}`}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-cream celular:h-11 celular:w-11 text-terra disabled:opacity-50"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </form>
              </span>
            </div>
          ))
        )}

        {errorActiva && (
          <p role="alert" className="border-t border-line px-5 py-3 text-[13px] text-terra">
            {errorActiva}
          </p>
        )}
        {errorBaja && (
          <p role="alert" className="border-t border-line px-5 py-3 text-[13px] text-terra">
            {errorBaja}
          </p>
        )}
      </section>

      {/* Form de alta / edición */}
      <section ref={formRef} className="h-fit rounded-2xl border border-line bg-surface p-6 celular:scroll-mt-20 celular:p-4">
        <h2 className="font-display text-[16px] font-bold tracking-tight">
          {editando ? 'Editar zona' : 'Nueva zona'}
        </h2>
        <form onReset={conservarLoEscrito} action={action} className="mt-4 space-y-4">
          {editando && <input type="hidden" name="id" value={editando.id} readOnly />}
          <div>
            <label htmlFor={`${id}-nombre`} className="text-[13px] font-semibold text-muted">
              Nombre de la zona
            </label>
            <input
              id={`${id}-nombre`}
              name="nombre"
              key={`nombre-${editando?.id ?? 'nuevo'}-${gen}`}
              defaultValue={editando?.nombre ?? ''}
              placeholder="Ej: Barrio Jardín"
              className="mt-1.5 h-[52px] w-full rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400"
            />
            {errores.nombre && <p role="alert" className="mt-1 text-[13px] text-terra">{errores.nombre}</p>}
          </div>

          <div>
            <label htmlFor={`${id}-costo`} className="text-[13px] font-semibold text-muted">
              Precio de envío
            </label>
            <div className="mt-1.5 flex h-[52px] items-center rounded-xl border border-line bg-cream px-4 focus-within:border-olive-400">
              <span className="mr-1 text-[16px] font-semibold text-muted">$</span>
              <input
                id={`${id}-costo`}
                name="costo"
                inputMode="numeric"
                key={`costo-${editando?.id ?? 'nuevo'}-${gen}`}
                defaultValue={editando ? String(Math.round(editando.costoEnvioCentavos / 100)) : ''}
                placeholder="0"
                className="flex-1 bg-transparent text-[16px] font-semibold outline-none celular:min-w-0"
              />
            </div>
            {errores.costoEnvioCentavos && (
              <p role="alert" className="mt-1 text-[13px] text-terra">{errores.costoEnvioCentavos}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={pendiente}
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-olive-600 font-display text-[15px] font-bold text-cream disabled:opacity-60"
          >
            {pendiente ? (
              'Guardando…'
            ) : editando ? (
              'Guardar cambios'
            ) : (
              <>
                <PlusIcon className="h-5 w-5" /> Agregar zona
              </>
            )}
          </button>

          {editando && (
            <button
              type="button"
              onClick={() => setEditando(null)}
              className="w-full text-[13px] font-semibold text-muted hover:text-ink celular:h-11"
            >
              Cancelar edición
            </button>
          )}

          {errores.form && (
            <p role="alert" className="text-[13px] font-semibold text-terra">
              {errores.form}
            </p>
          )}
        </form>
      </section>
    </div>
  );
}
