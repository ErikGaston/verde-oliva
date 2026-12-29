'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { type Direccion, type Rubro, reordenar, rubrosOrdenados } from '@/lib/rubros/rubros';
import {
  agregarRubro,
  cambiarActivoRubro,
  eliminarRubro,
  ordenarRubro,
  renombrarRubro,
  type ResultadoRubro,
} from '../acciones';

// ABM de rubros (VO-21). Cada cambio se guarda al toque, sin botón de "guardar". El
// orden, el activo y la baja se ven en el momento (useOptimistic) y, si el servidor
// los rechaza, la lista vuelve sola a lo que está guardado.
type Cambio =
  | { tipo: 'mover'; id: number; direccion: Direccion }
  | { tipo: 'activo'; id: number; activo: boolean }
  | { tipo: 'borrar'; id: number };

function aplicar(rubros: Rubro[], cambio: Cambio): Rubro[] {
  switch (cambio.tipo) {
    case 'mover':
      return reordenar(rubros, cambio.id, cambio.direccion);
    case 'activo':
      return rubros.map((r) => (r.id === cambio.id ? { ...r, activo: cambio.activo } : r));
    case 'borrar':
      return rubros.filter((r) => r.id !== cambio.id);
  }
}

const SIN_CONEXION = 'No se pudo guardar. Revisá la conexión y probá de nuevo.';

export function PanelRubros({
  rubros: guardados,
  productosPorRubro,
}: {
  rubros: Rubro[];
  productosPorRubro: Record<number, number>;
}) {
  const [optimistas, aplicarOptimista] = useOptimistic(guardados, aplicar);
  const rubros = rubrosOrdenados(optimistas);
  const [guardando, iniciar] = useTransition();
  const [nombreNuevo, setNombreNuevo] = useState('');
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombreEdit, setNombreEdit] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Corre la acción, mostrando antes el cambio optimista si lo hay. `alGuardar` corre
  // solo si el servidor lo aceptó.
  function guardar(
    accion: () => Promise<ResultadoRubro>,
    opciones: { cambio?: Cambio; alGuardar?: () => void } = {},
  ) {
    setError(null);
    iniciar(async () => {
      if (opciones.cambio) aplicarOptimista(opciones.cambio);
      try {
        const resultado = await accion();
        if (resultado.ok) opciones.alGuardar?.();
        else setError(resultado.error);
      } catch {
        setError(SIN_CONEXION);
      }
    });
  }

  function agregar() {
    guardar(() => agregarRubro(nombreNuevo), { alGuardar: () => setNombreNuevo('') });
  }

  function mover(id: number, direccion: Direccion) {
    guardar(() => ordenarRubro(id, direccion), { cambio: { tipo: 'mover', id, direccion } });
  }

  function alternarActivo(r: Rubro) {
    const activo = !r.activo;
    guardar(() => cambiarActivoRubro(r.id, activo), { cambio: { tipo: 'activo', id: r.id, activo } });
  }

  function empezarEdicion(r: Rubro) {
    setEditandoId(r.id);
    setNombreEdit(r.nombre);
    setError(null);
  }

  function guardarEdicion(id: number) {
    guardar(() => renombrarRubro(id, nombreEdit), { alGuardar: () => setEditandoId(null) });
  }

  function borrar(id: number) {
    if ((productosPorRubro[id] ?? 0) > 0) return;
    guardar(() => eliminarRubro(id), { cambio: { tipo: 'borrar', id } });
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden px-7 pb-7 celular:px-4 celular:pb-6">
      {/* Alta de rubro */}
      <div className="mb-4 flex items-center gap-2.5 celular:flex-col celular:items-stretch">
        <input
          value={nombreNuevo}
          onChange={(e) => setNombreNuevo(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') agregar();
          }}
          placeholder="Nombre del nuevo rubro…"
          aria-label="Nombre del nuevo rubro"
          className="h-13 flex-1 rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400 celular:flex-none"
        />
        <button
          type="button"
          onClick={agregar}
          disabled={guardando}
          className="flex h-13 items-center gap-2 rounded-xl bg-olive-600 px-6 font-display text-[15px] font-bold text-cream disabled:opacity-60 celular:justify-center"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Agregar rubro
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-3 text-[13.5px] font-semibold text-terra">
          {error}
        </p>
      )}

      {/* Lista ordenable */}
      <div className="no-sb flex-1 overflow-y-auto">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="grid grid-cols-[96px_1fr_130px_120px_96px] items-center gap-2 border-b border-line px-4 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted celular:hidden">
            <span>Orden</span>
            <span>Rubro</span>
            <span className="text-center">Productos</span>
            <span className="text-center">Activo</span>
            <span className="text-right">Acciones</span>
          </div>

          {rubros.length === 0 ? (
            <p className="px-5 py-10 text-center text-[15px] text-muted">
              No hay rubros. Agregá el primero arriba.
            </p>
          ) : (
            rubros.map((r, i) => {
              const cantidad = productosPorRubro[r.id] ?? 0;
              const editando = editandoId === r.id;
              return (
                <div
                  key={r.id}
                  className={`grid grid-cols-[96px_1fr_130px_120px_96px] items-center gap-2 px-4 py-2.5 celular:grid-cols-[minmax(0,1fr)_auto] celular:gap-x-3 celular:gap-y-1 celular:py-3 ${
                    i < rubros.length - 1 ? 'border-b border-line' : ''
                  } ${r.activo ? '' : 'opacity-60'}`}
                >
                  {/* Reordenar */}
                  <div className="flex gap-1.5 celular:col-start-1 celular:row-start-3 celular:mt-1">
                    <button
                      type="button"
                      onClick={() => mover(r.id, 'subir')}
                      disabled={i === 0}
                      aria-label={`Subir ${r.nombre}`}
                      className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-cream celular:h-11 celular:w-11 disabled:opacity-30"
                    >
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M12 19V5M5 12l7-7 7 7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => mover(r.id, 'bajar')}
                      disabled={i === rubros.length - 1}
                      aria-label={`Bajar ${r.nombre}`}
                      className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-cream celular:h-11 celular:w-11 disabled:opacity-30"
                    >
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M12 5v14M5 12l7 7 7-7" />
                      </svg>
                    </button>
                  </div>

                  {/* Nombre (o edición inline) */}
                  {editando ? (
                    <input
                      value={nombreEdit}
                      onChange={(e) => setNombreEdit(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') guardarEdicion(r.id);
                        if (e.key === 'Escape') setEditandoId(null);
                      }}
                      autoFocus
                      aria-label={`Nombre de ${r.nombre}`}
                      className="h-11 w-full rounded-lg border border-olive-400 bg-cream px-3 text-[16px] font-semibold outline-none celular:col-start-1 celular:row-start-1 celular:min-w-0"
                    />
                  ) : (
                    <span className="text-[16px] font-semibold celular:col-start-1 celular:row-start-1">{r.nombre}</span>
                  )}

                  {/* Conteo */}
                  <span className="text-center text-[14px] text-muted celular:col-start-1 celular:row-start-2 celular:text-left celular:text-[13px]">
                    {cantidad} {cantidad === 1 ? 'producto' : 'productos'}
                  </span>

                  {/* Activo */}
                  <div className="flex justify-center celular:col-start-2 celular:row-start-1 celular:row-span-2 celular:justify-end">
                    <button
                      type="button"
                      onClick={() => alternarActivo(r)}
                      role="switch"
                      aria-checked={r.activo}
                      aria-label={`${r.activo ? 'Desactivar' : 'Activar'} ${r.nombre}`}
                      className={`flex h-8 w-14 items-center rounded-full p-1 ${
                        r.activo ? 'justify-end bg-olive-500' : 'justify-start bg-line'
                      }`}
                    >
                      <span className="h-6 w-6 rounded-full bg-white shadow" />
                    </button>
                  </div>

                  {/* Acciones */}
                  <div className="flex justify-end gap-1.5 celular:col-start-2 celular:row-start-3 celular:mt-1">
                    {editando ? (
                      <button
                        type="button"
                        onClick={() => guardarEdicion(r.id)}
                        aria-label={`Guardar ${r.nombre}`}
                        className="grid h-10 w-10 place-items-center rounded-lg bg-olive-600 text-cream celular:h-11 celular:w-11"
                      >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => empezarEdicion(r)}
                        aria-label={`Renombrar ${r.nombre}`}
                        className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-cream celular:h-11 celular:w-11"
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M12 20h9M16 4l4 4L8 20H4v-4L16 4Z" />
                        </svg>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => borrar(r.id)}
                      disabled={cantidad > 0}
                      title={cantidad > 0 ? 'No se puede borrar: tiene productos. Desactivalo.' : undefined}
                      aria-label={`Borrar ${r.nombre}`}
                      className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-cream celular:h-11 celular:w-11 text-terra disabled:opacity-30"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
