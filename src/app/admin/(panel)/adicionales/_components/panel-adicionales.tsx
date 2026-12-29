'use client';

import {
  useActionState,
  useId,
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type ComponentProps,
} from 'react';
import type { Adicional } from '@/lib/db/adicionales';
import { precioCorto } from '@/lib/dinero';
import { llevarAlFormEnCelular } from '../../_components/llevar-al-form';
import {
  cambiarActivoAdicional,
  eliminarAdicional,
  guardarAdicional,
  type ResultadoAdicional,
} from '../acciones';

const estadoInicial: ResultadoAdicional = { estado: 'inicial' };

function ToppingIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
      <path d="M4 13h16M5 13a7 7 0 0 1 14 0M8.5 9.5h.01M12 8h.01M15.5 9.5h.01M6 17h12" />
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

// Lo que se está escribiendo en el form. Los campos son controlados: React limpia los
// no controlados cuando termina la acción, y se perdería lo escrito si no valida.
interface Borrador {
  id: number | null; // null = adicional nuevo
  nombre: string;
  precio: string;
}

const VACIO: Borrador = { id: null, nombre: '', precio: '' };

type Cambio = { tipo: 'activo'; id: number; activo: boolean } | { tipo: 'borrar'; id: number };

function aplicar(lista: Adicional[], cambio: Cambio): Adicional[] {
  return cambio.tipo === 'borrar'
    ? lista.filter((a) => a.id !== cambio.id)
    : lista.map((a) => (a.id === cambio.id ? { ...a, activo: cambio.activo } : a));
}

export function PanelAdicionales({ adicionales: guardados }: { adicionales: Adicional[] }) {
  const id = useId();
  const [estado, action, pendiente] = useActionState(guardarAdicional, estadoInicial);
  const [borrador, setBorrador] = useState<Borrador>(VACIO);
  const editando = borrador.id !== null;
  // Al guardar bien, el form vuelve a "Nuevo" (ajuste en el render, sin useEffect).
  const [estadoPrevio, setEstadoPrevio] = useState(estado);
  if (estado !== estadoPrevio) {
    setEstadoPrevio(estado);
    if (estado.estado === 'ok') setBorrador(VACIO);
  }

  // Activar y borrar se ven en el momento; si el servidor los rechaza, vuelven solos.
  const [adicionales, aplicarOptimista] = useOptimistic(guardados, aplicar);
  const [, iniciar] = useTransition();
  const [errorLista, setErrorLista] = useState<string | null>(null);
  const formRef = useRef<HTMLElement>(null);

  function cambiarLista(cambio: Cambio, accion: () => Promise<ResultadoAdicional>) {
    setErrorLista(null);
    iniciar(async () => {
      aplicarOptimista(cambio);
      try {
        const resultado = await accion();
        if (resultado.estado === 'error') setErrorLista(resultado.errores.form ?? null);
        else if (cambio.tipo === 'borrar') {
          setBorrador((prev) => (prev.id === cambio.id ? VACIO : prev));
        }
      } catch {
        setErrorLista('No se pudo guardar. Revisá la conexión y probá de nuevo.');
      }
    });
  }

  const errores = estado.estado === 'error' ? estado.errores : {};

  return (
    <div className="no-sb grid flex-1 grid-cols-[1fr_380px] gap-5 overflow-y-auto px-7 pb-7 celular:grid-cols-1 celular:content-start celular:gap-4 celular:px-4 celular:pb-6">
      {/* Listado de adicionales */}
      <section className="h-fit overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="grid grid-cols-[1fr_120px_80px_100px] gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted celular:hidden">
          <span>Adicional</span>
          <span className="text-right">Precio</span>
          <span className="text-center">Activo</span>
          <span className="text-right">Acciones</span>
        </div>

        {adicionales.length === 0 ? (
          <p className="px-5 py-10 text-center text-[15px] text-muted">
            Todavía no cargaste adicionales. Agregá el primero con el formulario.
          </p>
        ) : (
          adicionales.map((a, i) => (
            <div
              key={a.id}
              className={`grid grid-cols-[1fr_120px_80px_100px] items-center gap-2 px-5 py-3.5 text-[15px] hover:bg-cream celular:grid-cols-[minmax(0,1fr)_auto_auto] celular:gap-x-3 celular:gap-y-0.5 celular:px-4 celular:py-3 ${
                i < adicionales.length - 1 ? 'border-b border-line' : ''
              } ${a.activo ? '' : 'opacity-60'}`}
            >
              <span className="flex items-center gap-2.5 font-semibold">
                <ToppingIcon className="h-5 w-5 text-olive-500 celular:shrink-0" />
                {a.nombre}
              </span>
              <span className="text-right font-display font-bold celular:col-start-1 celular:row-start-2 celular:pl-[30px] celular:text-left">
                {precioCorto(a.precioCentavos)}
              </span>
              <span className="flex justify-center celular:col-start-2 celular:row-start-1 celular:row-span-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={a.activo}
                  aria-label={`${a.activo ? 'Desactivar' : 'Activar'} ${a.nombre}`}
                  onClick={() =>
                    cambiarLista({ tipo: 'activo', id: a.id, activo: !a.activo }, () =>
                      cambiarActivoAdicional(a.id, !a.activo),
                    )
                  }
                  className={`flex h-8 w-14 items-center rounded-full p-1 ${
                    a.activo ? 'justify-end bg-olive-500' : 'justify-start bg-line'
                  }`}
                >
                  <span className="h-6 w-6 rounded-full bg-white shadow" />
                </button>
              </span>
              <span className="flex justify-end gap-1.5 celular:col-start-3 celular:row-start-1 celular:row-span-2">
                <button
                  type="button"
                  onClick={() => {
                    setBorrador({
                      id: a.id,
                      nombre: a.nombre,
                      precio: precioCorto(a.precioCentavos).replace('$', ''),
                    });
                    llevarAlFormEnCelular(formRef.current);
                  }}
                  disabled={pendiente}
                  aria-label={`Editar ${a.nombre}`}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-cream celular:h-11 celular:w-11"
                >
                  <EditIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    cambiarLista({ tipo: 'borrar', id: a.id }, () => eliminarAdicional(a.id))
                  }
                  aria-label={`Eliminar ${a.nombre}`}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-cream celular:h-11 celular:w-11 text-terra"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </span>
            </div>
          ))
        )}

        {errorLista && (
          <p role="alert" className="border-t border-line px-5 py-3 text-[13px] text-terra">
            {errorLista}
          </p>
        )}
      </section>

      {/* Form de alta / edición */}
      <section ref={formRef} className="h-fit rounded-2xl border border-line bg-surface p-6 celular:scroll-mt-20 celular:p-4">
        <h2 className="font-display text-[16px] font-bold tracking-tight">
          {editando ? 'Editar adicional' : 'Nuevo adicional'}
        </h2>
        <form action={action} className="mt-4 space-y-4">
          <input type="hidden" name="id" value={borrador.id ?? ''} readOnly />
          <div>
            <label htmlFor={`${id}-nombre`} className="text-[13px] font-semibold text-muted">
              Nombre del adicional
            </label>
            <input
              id={`${id}-nombre`}
              name="nombre"
              value={borrador.nombre}
              onChange={(e) => setBorrador((prev) => ({ ...prev, nombre: e.target.value }))}
              placeholder="Ej: Cheddar"
              className="mt-1.5 h-[52px] w-full rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400"
            />
            {errores.nombre && (
              <p role="alert" className="mt-1 text-[13px] text-terra">{errores.nombre}</p>
            )}
          </div>

          <div>
            <label htmlFor={`${id}-precio`} className="text-[13px] font-semibold text-muted">
              Precio
            </label>
            <div className="mt-1.5 flex h-[52px] items-center rounded-xl border border-line bg-cream px-4 focus-within:border-olive-400">
              <span className="mr-1 text-[16px] font-semibold text-muted">$</span>
              <input
                id={`${id}-precio`}
                name="precio"
                inputMode="numeric"
                value={borrador.precio}
                onChange={(e) => setBorrador((prev) => ({ ...prev, precio: e.target.value }))}
                placeholder="0"
                className="flex-1 bg-transparent text-[16px] font-semibold outline-none celular:min-w-0"
              />
            </div>
            {errores.precioCentavos && (
              <p role="alert" className="mt-1 text-[13px] text-terra">{errores.precioCentavos}</p>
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
                <PlusIcon className="h-5 w-5" /> Agregar adicional
              </>
            )}
          </button>

          {editando && (
            <button
              type="button"
              onClick={() => setBorrador(VACIO)}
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
