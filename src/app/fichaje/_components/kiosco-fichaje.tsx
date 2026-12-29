'use client';

import { useActionState, useState } from 'react';
import { Girando } from '@/components/girando';
import type { TipoMarca } from '@/lib/rrhh/fichaje';
import { registrarFichaje, type ResultadoFichaje } from '../acciones';

const INICIAL: ResultadoFichaje = { estado: 'inicial' };

export type EmpleadoConProxima = { id: number; nombre: string; proxima: TipoMarca };

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export function KioscoFichaje({ empleados }: { empleados: EmpleadoConProxima[] }) {
  const [seleccionado, setSeleccionado] = useState<EmpleadoConProxima | null>(null);

  // El PIN y el resultado viven en FichajeEmpleado, que se desmonta al volver: cada
  // vez que alguien toca su nombre arranca de cero. Si quedaran acá, el "Entrada
  // registrada" (o el error) anterior seguiría en pantalla y taparía el teclado.
  if (seleccionado) {
    return (
      <FichajeEmpleado
        key={seleccionado.id}
        empleado={seleccionado}
        onVolver={() => setSeleccionado(null)}
      />
    );
  }

  // Pantalla inicial: elegí tu nombre.
  return (
    <div className="flex min-h-dvh flex-col bg-cream p-8">
      <header className="mb-8 text-center">
        <h1 className="font-display text-[34px] font-extrabold tracking-tight text-ink">Fichaje</h1>
        <p className="mt-1 text-[16px] text-muted">Tocá tu nombre para marcar entrada o salida.</p>
      </header>
      {empleados.length === 0 ? (
        <p className="m-auto text-[16px] text-muted">No hay empleados activos cargados.</p>
      ) : (
        <div className="m-auto grid w-full max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3">
          {empleados.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setSeleccionado(e)}
              className="flex h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-surface p-4 active:scale-[.98] hover:border-olive-300"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full bg-olive-100 font-display text-[20px] font-bold text-olive-700">
                {e.nombre.trim().charAt(0).toUpperCase()}
              </span>
              <span className="text-[16px] font-bold text-ink">{e.nombre}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FichajeEmpleado({
  empleado,
  onVolver,
}: {
  empleado: EmpleadoConProxima;
  onVolver: () => void;
}) {
  const [pin, setPin] = useState('');
  const [resultado, accion, enviando] = useActionState(registrarFichaje, INICIAL);

  function tecla(d: string) {
    setPin((p) => (p.length < 4 ? p + d : p));
  }
  function borrar() {
    setPin((p) => p.slice(0, -1));
  }

  // Pantalla de éxito tras fichar.
  if (resultado.estado === 'ok') {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-olive-800 p-8 text-cream">
        <div className="grid h-24 w-24 place-items-center rounded-full bg-cream">
          <svg className="h-12 w-12 text-olive-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M5 12l4 4L19 7" />
          </svg>
        </div>
        <div className="text-center">
          <p className="font-display text-[34px] font-extrabold tracking-tight">
            {resultado.tipo === 'entrada' ? 'Entrada registrada' : 'Salida registrada'}
          </p>
          <p className="mt-2 text-[18px] text-cream/80">{empleado.nombre}</p>
        </div>
        <button
          type="button"
          onClick={onVolver}
          className="mt-2 h-14 rounded-2xl bg-cream px-10 font-display text-[17px] font-bold text-olive-800 active:scale-[.99]"
        >
          Listo
        </button>
      </div>
    );
  }

  // Pantalla del PIN del empleado elegido.
  const accionLabel = empleado.proxima === 'entrada' ? 'Marcar entrada' : 'Marcar salida';
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-7 bg-cream p-8">
      <div className="text-center">
        <p className="text-[14px] font-semibold uppercase tracking-wide text-muted">Fichando</p>
        <h1 className="mt-1 font-display text-[32px] font-extrabold tracking-tight text-ink">
          {empleado.nombre}
        </h1>
        <span
          className={`mt-3 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[15px] font-bold ${
            empleado.proxima === 'entrada' ? 'bg-olive-600 text-cream' : 'bg-amber/20 text-amber'
          }`}
        >
          {accionLabel}
        </span>
      </div>

      {/* Puntos del PIN */}
      <div className="flex gap-4" aria-label="PIN ingresado">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-5 w-5 rounded-full border-2 ${
              i < pin.length ? 'border-olive-600 bg-olive-600' : 'border-line bg-surface'
            }`}
          />
        ))}
      </div>

      {resultado.estado === 'error' && (
        <p role="alert" className="text-[14px] text-terra">{resultado.mensaje}</p>
      )}

      <form action={accion} className="flex flex-col items-center gap-5">
        <input type="hidden" name="empleadoId" value={empleado.id} readOnly />
        <input type="hidden" name="pin" value={pin} readOnly />

        {/* Teclado numérico */}
        <div className="grid grid-cols-3 gap-3">
          {TECLAS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => tecla(d)}
              className="h-[72px] w-[72px] rounded-2xl border border-line bg-surface font-display text-[26px] font-bold text-ink active:scale-95 active:bg-olive-50"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={borrar}
            aria-label="Borrar"
            className="grid h-[72px] w-[72px] place-items-center rounded-2xl border border-line bg-surface text-muted active:scale-95"
          >
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 5H9L3 12l6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1ZM17 9l-6 6M11 9l6 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => tecla('0')}
            className="h-[72px] w-[72px] rounded-2xl border border-line bg-surface font-display text-[26px] font-bold text-ink active:scale-95 active:bg-olive-50"
          >
            0
          </button>
          <button
            type="submit"
            disabled={pin.length !== 4 || enviando}
            aria-label={enviando ? 'Registrando…' : 'Confirmar fichaje'}
            className="grid h-[72px] w-[72px] place-items-center rounded-2xl bg-olive-600 text-cream active:scale-95 disabled:opacity-40"
          >
            {enviando ? (
              <Girando className="h-8 w-8" />
            ) : (
              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M5 12l4 4L19 7" />
              </svg>
            )}
          </button>
        </div>
      </form>

      <button type="button" onClick={onVolver} className="text-[15px] font-semibold text-muted">
        Cancelar
      </button>
    </div>
  );
}
