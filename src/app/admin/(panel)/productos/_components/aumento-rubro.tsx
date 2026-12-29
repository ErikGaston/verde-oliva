'use client';

import { useActionState, useId, useMemo, useState } from 'react';
import { pesosACentavos, precioCorto } from '@/lib/dinero';
import { conservarLoEscrito } from '@/lib/formulario';
import { aplicarAumento, type Aumento } from '@/lib/precios/aumento';
import { aplicarAumentoARubro, type ResultadoProducto } from '../acciones';
import type { ProductoAdmin } from '@/lib/db/productos';
import type { Rubro } from '@/lib/rubros/rubros';

const INICIAL: ResultadoProducto = { estado: 'inicial' };
type Tipo = 'porcentaje' | 'monto';

/** Devuelve el Aumento parseado, o null si el valor no es válido (> 0). */
function parsearAumento(tipo: Tipo, valor: string): Aumento | null {
  if (tipo === 'porcentaje') {
    const n = Number(valor.replace(',', '.'));
    return Number.isFinite(n) && n > 0 ? { tipo: 'porcentaje', porcentaje: n } : null;
  }
  try {
    const c = pesosACentavos(valor);
    return c > 0 ? { tipo: 'monto', montoCentavos: c } : null;
  } catch {
    return null;
  }
}

export function AumentoRubro({
  productos,
  rubros,
}: {
  productos: ProductoAdmin[];
  rubros: readonly Rubro[];
}) {
  const id = useId();
  const rubrosConConteo = useMemo(
    () =>
      rubros
        .map((r) => ({ rubro: r, cantidad: productos.filter((p) => p.rubroId === r.id).length }))
        .filter((r) => r.cantidad > 0),
    [rubros, productos],
  );

  const [rubroId, setRubroId] = useState<number | null>(rubrosConConteo[0]?.rubro.id ?? null);
  const [tipo, setTipo] = useState<Tipo>('porcentaje');
  const [valor, setValor] = useState('');
  const [resultado, accion, aplicando] = useActionState(aplicarAumentoARubro, INICIAL);

  // Tras aplicar con éxito, limpio el valor para que la vista previa no muestre un
  // segundo aumento sobre los precios ya actualizados. Se ajusta en render (no en
  // useEffect: la regla del repo lo prohíbe), comparando el resultado por
  // referencia — useActionState devuelve un objeto nuevo en cada envío.
  const [resultadoPrevio, setResultadoPrevio] = useState(resultado);
  if (resultado !== resultadoPrevio) {
    setResultadoPrevio(resultado);
    if (resultado.estado === 'aplicado') setValor('');
  }

  const rubroNombre = rubros.find((r) => r.id === rubroId)?.nombre ?? '';
  const productosDelRubro = useMemo(
    () => productos.filter((p) => p.rubroId === rubroId),
    [productos, rubroId],
  );
  const aumento = parsearAumento(tipo, valor);
  const detalle = tipo === 'porcentaje' ? `+${valor || '0'}%` : `+$${valor || '0'}`;
  const errores = resultado.estado === 'error' ? resultado.errores : {};

  return (
    <div className="grid grid-cols-[420px_1fr] gap-5 celular:grid-cols-1 celular:gap-4">
      {/* Panel de configuración */}
      <form onReset={conservarLoEscrito} action={accion} className="h-fit rounded-2xl border border-line bg-surface p-6 celular:p-4">
        <input type="hidden" name="tipo" value={tipo} readOnly />
        <input type="hidden" name="rubroId" value={rubroId ?? ''} readOnly />
        <div className="space-y-5">
          <div>
            <label htmlFor={`${id}-rubro`} className="text-[13px] font-semibold text-muted">Rubro</label>
            <div className="relative mt-1.5">
              <select
                id={`${id}-rubro`}
                value={rubroId ?? ''}
                onChange={(e) => setRubroId(e.target.value ? Number(e.target.value) : null)}
                className="h-[52px] w-full appearance-none rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400"
              >
                {rubrosConConteo.map(({ rubro: r, cantidad }) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre} ({cantidad} {cantidad === 1 ? 'producto' : 'productos'})
                  </option>
                ))}
              </select>
              <svg className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
            {errores.rubro && <p role="alert" className="mt-1 text-[13px] text-terra">{errores.rubro}</p>}
          </div>

          <div>
            <span className="text-[13px] font-semibold text-muted">Tipo de aumento</span>
            <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-line bg-cream p-1 text-[14px] font-semibold">
              {(['porcentaje', 'monto'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTipo(t)}
                  className={`rounded-lg py-2.5 ${tipo === t ? 'bg-olive-700 text-cream' : 'text-muted'}`}
                >
                  {t === 'porcentaje' ? 'Porcentaje' : 'Monto fijo'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor={`${id}-valor`} className="text-[13px] font-semibold text-muted">Valor</label>
            <div className="mt-1.5 flex h-[52px] items-center rounded-xl border border-line bg-cream px-4 focus-within:border-olive-400">
              {tipo === 'monto' && <span className="mr-1 text-[18px] font-semibold text-muted">$</span>}
              <input
                id={`${id}-valor`}
                name="valor"
                inputMode="numeric"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                className="flex-1 bg-transparent font-display text-[20px] font-bold outline-none celular:min-w-0"
              />
              {tipo === 'porcentaje' && <span className="text-[18px] font-semibold text-muted">%</span>}
            </div>
            <p className="mt-2 text-[12.5px] text-muted">Se aplica sobre el precio actual de cada producto del rubro.</p>
            {errores.valor && <p role="alert" className="mt-1 text-[13px] text-terra">{errores.valor}</p>}
          </div>

          <button
            type="submit"
            disabled={aplicando || productosDelRubro.length === 0}
            className="h-13 w-full rounded-xl bg-olive-600 py-3.5 font-display text-[16px] font-bold text-cream disabled:opacity-50"
          >
            {aplicando ? 'Aplicando…' : `Aplicar a los ${productosDelRubro.length} productos`}
          </button>

          {resultado.estado === 'aplicado' && (
            <p role="status" className="rounded-xl border border-olive-200 bg-olive-50 px-4 py-3 text-[14px] text-olive-700">
              {resultado.mensaje}
            </p>
          )}
        </div>
      </form>

      {/* Vista previa */}
      <section className="h-fit overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-3 celular:flex-wrap celular:gap-x-3 celular:px-4">
          <h2 className="font-display text-[15px] font-bold tracking-tight">
            Vista previa · {rubroNombre} {detalle}
          </h2>
          <span className="text-[12.5px] text-muted">Todavía no se aplicó</span>
        </div>
        <div className="grid grid-cols-[1fr_120px_40px_120px] gap-2 border-b border-line px-5 py-2.5 text-[12px] font-bold uppercase tracking-wide text-muted celular:grid-cols-[minmax(0,1fr)_72px_16px_76px] celular:px-4">
          <span>Producto</span>
          <span className="text-right">Ahora</span>
          <span />
          <span className="text-right">Queda</span>
        </div>
        {productosDelRubro.length === 0 ? (
          <p className="px-5 py-8 text-center text-[14px] text-muted">Este rubro no tiene productos.</p>
        ) : (
          productosDelRubro.map((p, i) => {
            const queda = aumento ? aplicarAumento(p.precioCentavos, aumento) : p.precioCentavos;
            return (
              <div
                key={p.id}
                className={`grid grid-cols-[1fr_120px_40px_120px] items-center gap-2 px-5 py-2.5 text-[14px] celular:grid-cols-[minmax(0,1fr)_72px_16px_76px] celular:px-4 ${
                  i < productosDelRubro.length - 1 ? 'border-b border-line' : ''
                }`}
              >
                <span className="font-semibold">{p.nombre}</span>
                <span className="text-right text-muted line-through">{precioCorto(p.precioCentavos)}</span>
                <span className="text-center text-olive-500">→</span>
                <span className="text-right font-display font-bold text-olive-700">{precioCorto(queda)}</span>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
