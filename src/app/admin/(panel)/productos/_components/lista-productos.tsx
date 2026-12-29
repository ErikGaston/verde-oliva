'use client';

import Link from 'next/link';
import { useMemo, useOptimistic, useState, useTransition } from 'react';
import { precioCorto } from '@/lib/dinero';
import type { ProductoAdmin } from '@/lib/db/productos';
import { type Direccion, productosPorPosicion, reordenarProducto } from '@/lib/productos/orden';
import type { Rubro } from '@/lib/rubros/rubros';
import { ordenarProducto } from '../acciones';

// null = "Todos" (sin filtro de rubro).
export function ListaProductos({
  productos,
  rubros,
}: {
  productos: ProductoAdmin[];
  rubros: readonly Rubro[];
}) {
  // El orden nuevo se ve en el momento; si el servidor lo rechaza, vuelve solo al
  // que está guardado.
  const [prods, moverOptimista] = useOptimistic(
    productos,
    (lista, { id, direccion }: { id: number; direccion: Direccion }) =>
      reordenarProducto(lista, id, direccion),
  );
  const [, iniciar] = useTransition();
  const [errorOrden, setErrorOrden] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [rubroActivo, setRubroActivo] = useState<number | null>(null);

  const nombrePorId = useMemo(() => new Map(rubros.map((r) => [r.id, r.nombre])), [rubros]);

  // Se puede reordenar solo cuando hay un rubro elegido y no hay búsqueda: el
  // orden (`posicion`) es DENTRO de cada rubro, así que "Todos" o buscar lo
  // dejan de lado.
  const ordenable = rubroActivo !== null && busqueda.trim() === '';

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const base = prods.filter((p) => {
      const coincideTexto = q === '' || p.nombre.toLowerCase().includes(q);
      const coincideRubro = rubroActivo === null || p.rubroId === rubroActivo;
      return coincideTexto && coincideRubro;
    });
    return ordenable ? productosPorPosicion(base) : base;
  }, [prods, busqueda, rubroActivo, ordenable]);

  function mover(id: number, direccion: Direccion) {
    setErrorOrden(null);
    iniciar(async () => {
      moverOptimista({ id, direccion });
      try {
        setErrorOrden(await ordenarProducto(id, direccion));
      } catch {
        setErrorOrden('No se pudo guardar el orden. Revisá la conexión y probá de nuevo.');
      }
    });
  }

  const cols = ordenable
    ? 'grid-cols-[84px_1fr_140px_130px_120px_80px]'
    : 'grid-cols-[1fr_140px_130px_120px_80px]';
  // En celular cada producto es una tarjeta: nombre arriba; precio, rubro y
  // disponibilidad abajo; editar a la derecha (y las flechas a la izquierda).
  const filaCelular = ordenable
    ? 'celular:grid-cols-[auto_minmax(0,1fr)_auto]'
    : 'celular:grid-cols-[minmax(0,1fr)_auto]';
  const colTexto = ordenable ? 'celular:col-start-2' : 'celular:col-start-1';
  const colEditar = ordenable ? 'celular:col-start-3' : 'celular:col-start-2';

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Búsqueda + filtros por rubro */}
      <div className="flex flex-wrap items-center gap-2.5 px-7 pb-3 celular:flex-col celular:flex-nowrap celular:items-stretch celular:px-4">
        <div className="flex h-11 w-[260px] items-center gap-2 rounded-xl border border-line bg-surface px-3 celular:w-full">
          <svg className="h-5 w-5 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3-3" />
          </svg>
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar producto…"
            className="w-full bg-transparent text-[15px] outline-none celular:text-[16px]"
          />
        </div>
        {/* En celular los rubros van en una tira que se desliza; en la POS, `contents`
            los deja en la misma fila que la búsqueda. */}
        <div className="no-sb contents celular:-mx-4 celular:flex celular:gap-2 celular:overflow-x-auto celular:px-4">
          <button
            type="button"
            onClick={() => setRubroActivo(null)}
            className={`h-11 rounded-xl px-4 text-[14px] font-semibold celular:shrink-0 celular:whitespace-nowrap ${
              rubroActivo === null
                ? 'bg-olive-700 text-cream'
                : 'border border-line bg-surface text-ink'
            }`}
          >
            Todos
          </button>
          {rubros.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRubroActivo(r.id)}
              className={`h-11 rounded-xl px-4 text-[14px] font-semibold celular:shrink-0 celular:whitespace-nowrap ${
                rubroActivo === r.id
                  ? 'bg-olive-700 text-cream'
                  : 'border border-line bg-surface text-ink'
              }`}
            >
              {r.nombre}
            </button>
          ))}
        </div>
      </div>

      {ordenable && (
        <p className="px-7 pb-2 text-[13px] text-muted celular:px-4">
          Ordená con las flechas cómo salen en la carta. Se guarda solo.
        </p>
      )}
      {errorOrden && (
        <p role="alert" className="px-7 pb-2 text-[13px] font-semibold text-terra celular:px-4">
          {errorOrden}
        </p>
      )}

      {/* Tabla */}
      <div className="no-sb flex-1 overflow-y-auto px-7 pb-6 celular:px-4">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className={`grid ${cols} gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted celular:hidden`}>
            {ordenable && <span>Orden</span>}
            <span>Producto</span>
            <span>Rubro</span>
            <span>Precio</span>
            <span>Disponible</span>
            <span className="text-right">Editar</span>
          </div>

          {filtrados.length === 0 ? (
            <p className="px-5 py-10 text-center text-[15px] text-muted">
              No hay productos que coincidan con la búsqueda.
            </p>
          ) : (
            filtrados.map((p, i) => (
              <div
                key={p.id}
                className={`grid ${cols} items-center gap-2 px-5 py-3 text-[14px] hover:bg-cream ${filaCelular} celular:gap-x-3 celular:gap-y-1 celular:px-4 ${
                  i < filtrados.length - 1 ? 'border-b border-line' : ''
                } ${p.disponible ? '' : 'opacity-70'}`}
              >
                {ordenable && (
                  <div className="flex gap-1.5 celular:row-start-1 celular:row-span-2 celular:flex-col">
                    <button
                      type="button"
                      onClick={() => mover(p.id, 'subir')}
                      disabled={i === 0}
                      aria-label={`Subir ${p.nombre}`}
                      className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-cream disabled:opacity-30 celular:h-11 celular:w-11"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M12 19V5M5 12l7-7 7 7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => mover(p.id, 'bajar')}
                      disabled={i === filtrados.length - 1}
                      aria-label={`Bajar ${p.nombre}`}
                      className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-cream disabled:opacity-30 celular:h-11 celular:w-11"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                        <path d="M12 5v14M5 12l7 7 7-7" />
                      </svg>
                    </button>
                  </div>
                )}
                <span className={`font-semibold celular:row-start-1 celular:self-end ${colTexto}`}>{p.nombre}</span>
                <span className={`contents celular:row-start-2 celular:flex celular:flex-wrap celular:items-center celular:gap-x-2 celular:gap-y-1 celular:self-start ${colTexto}`}>
                  <span className="text-muted">
                    {p.rubroId !== null ? nombrePorId.get(p.rubroId) ?? '—' : '—'}
                  </span>
                  <span className="font-display font-bold celular:order-first">{precioCorto(p.precioCentavos)}</span>
                  <span>
                    {p.disponible ? (
                      <span className="inline-flex items-center rounded-full bg-olive-100 px-2.5 py-1 text-[12.5px] font-semibold text-olive-700">
                        <span className="celular:hidden">Sí</span>
                        <span className="hidden celular:inline">Disponible</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-line px-2.5 py-1 text-[12.5px] font-semibold text-muted">
                        <span className="celular:hidden">No</span>
                        <span className="hidden celular:inline">No disponible</span>
                      </span>
                    )}
                  </span>
                </span>
                <span className={`text-right celular:row-start-1 celular:row-span-2 ${colEditar}`}>
                  <Link
                    href={`/admin/productos/${p.id}`}
                    aria-label={`Editar ${p.nombre}`}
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
      </div>
    </div>
  );
}
