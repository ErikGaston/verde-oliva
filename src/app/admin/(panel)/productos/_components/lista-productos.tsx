'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { precioCorto } from '@/lib/dinero';
import type { ProductoMuestra } from '../_datos-muestra';
import type { Rubro } from '@/lib/rubros/rubros';

// null = "Todos" (sin filtro de rubro).
export function ListaProductos({
  productos,
  rubros,
}: {
  productos: ProductoMuestra[];
  rubros: readonly Rubro[];
}) {
  const [busqueda, setBusqueda] = useState('');
  const [rubroActivo, setRubroActivo] = useState<number | null>(null);

  const nombrePorId = useMemo(
    () => new Map(rubros.map((r) => [r.id, r.nombre])),
    [rubros],
  );

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos.filter((p) => {
      const coincideTexto = q === '' || p.nombre.toLowerCase().includes(q);
      const coincideRubro = rubroActivo === null || p.rubroId === rubroActivo;
      return coincideTexto && coincideRubro;
    });
  }, [productos, busqueda, rubroActivo]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Búsqueda + filtros por rubro */}
      <div className="flex flex-wrap items-center gap-2.5 px-7 pb-3">
        <div className="flex h-11 w-[260px] items-center gap-2 rounded-xl border border-line bg-surface px-3">
          <svg className="h-5 w-5 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3-3" />
          </svg>
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar producto…"
            className="w-full bg-transparent text-[15px] outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setRubroActivo(null)}
          className={`h-11 rounded-xl px-4 text-[14px] font-semibold ${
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
            className={`h-11 rounded-xl px-4 text-[14px] font-semibold ${
              rubroActivo === r.id
                ? 'bg-olive-700 text-cream'
                : 'border border-line bg-surface text-ink'
            }`}
          >
            {r.nombre}
          </button>
        ))}
      </div>

      {/* Tabla */}
      <div className="no-sb flex-1 overflow-y-auto px-7 pb-6">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="grid grid-cols-[1fr_140px_130px_120px_80px] gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted">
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
                className={`grid grid-cols-[1fr_140px_130px_120px_80px] items-center gap-2 px-5 py-3 text-[14px] hover:bg-cream ${
                  i < filtrados.length - 1 ? 'border-b border-line' : ''
                } ${p.disponible ? '' : 'opacity-70'}`}
              >
                <span className="font-semibold">{p.nombre}</span>
                <span className="text-muted">
                  {p.rubroId !== null ? nombrePorId.get(p.rubroId) ?? '—' : '—'}
                </span>
                <span className="font-display font-bold">{precioCorto(p.precioCentavos)}</span>
                <span>
                  {p.disponible ? (
                    <span className="inline-flex items-center rounded-full bg-olive-100 px-2.5 py-1 text-[12.5px] font-semibold text-olive-700">
                      Sí
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-line px-2.5 py-1 text-[12.5px] font-semibold text-muted">
                      No
                    </span>
                  )}
                </span>
                <span className="text-right">
                  <Link
                    href={`/admin/productos/${p.id}`}
                    aria-label={`Editar ${p.nombre}`}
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
      </div>
    </div>
  );
}
