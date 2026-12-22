'use client';

import { useActionState, useState } from 'react';
import type { ConfigLocalInput } from '@/lib/validaciones/config';
import { guardarConfig, type ResultadoConfig } from '../acciones';

const estadoInicial: ResultadoConfig = { estado: 'inicial' };

const campo =
  'mt-1.5 h-[52px] w-full rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400';
const etiqueta = 'text-[13px] font-semibold text-muted';
const errorTxt = 'mt-1 text-[13px] text-terra';

export function PanelConfiguracion({ config }: { config: ConfigLocalInput }) {
  const [estado, action, pendiente] = useActionState(guardarConfig, estadoInicial);
  const [cerrado, setCerrado] = useState(config.cerradoHoy);

  const errores = estado.estado === 'error' ? estado.errores : {};

  return (
    <div className="no-sb flex-1 overflow-y-auto px-7 pb-7">
      <form action={action} className="flex min-h-full flex-col gap-5">
        <p className="rounded-xl border border-line bg-surface px-4 py-2.5 text-[13px] text-muted">
          Estos datos los usa la cara pública (menú y pedido por WhatsApp). Mientras no se conecte la
          base (VO-1) la pantalla valida pero no guarda.
        </p>

        <div className="grid flex-1 grid-cols-2 gap-5">
          {/* Datos del local */}
          <section className="h-fit rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-[16px] font-bold tracking-tight">Datos del local</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="nombre" className={etiqueta}>Nombre del local</label>
                <input id="nombre" name="nombre" defaultValue={config.nombre} placeholder="Verde Oliva" className={campo} />
                {errores.nombre && <p className={errorTxt}>{errores.nombre}</p>}
              </div>
              <div>
                <label htmlFor="direccion" className={etiqueta}>Dirección o zona</label>
                <input id="direccion" name="direccion" defaultValue={config.direccion} placeholder="Barrio, ciudad" className={campo} />
                {errores.direccion && <p className={errorTxt}>{errores.direccion}</p>}
              </div>
            </div>
          </section>

          {/* Pedidos y contacto */}
          <section className="h-fit rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-[16px] font-bold tracking-tight">Pedidos y contacto</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="whatsapp" className={etiqueta}>WhatsApp destino del pedido</label>
                <input
                  id="whatsapp"
                  name="whatsapp"
                  inputMode="tel"
                  defaultValue={config.whatsapp}
                  placeholder="5493515550100"
                  className={campo}
                />
                <p className="mt-1 text-[12.5px] text-muted">Formato internacional: 54 9 + área + número.</p>
                {errores.whatsapp && <p className={errorTxt}>{errores.whatsapp}</p>}
              </div>
              <div>
                <label htmlFor="minimo" className={etiqueta}>Mínimo de pedido (envíos)</label>
                <div className="mt-1.5 flex h-[52px] items-center rounded-xl border border-line bg-cream px-4 focus-within:border-olive-400">
                  <span className="mr-1 text-[16px] font-semibold text-muted">$</span>
                  <input
                    id="minimo"
                    name="minimo"
                    inputMode="numeric"
                    defaultValue={config.minimoPedidoCentavos ? String(Math.round(config.minimoPedidoCentavos / 100)) : ''}
                    placeholder="0"
                    className="flex-1 bg-transparent text-[16px] font-semibold outline-none"
                  />
                </div>
                <p className="mt-1 text-[12.5px] text-muted">0 = sin mínimo. Aplica solo a pedidos con envío.</p>
                {errores.minimoPedidoCentavos && <p className={errorTxt}>{errores.minimoPedidoCentavos}</p>}
              </div>
            </div>
          </section>
        </div>

        {/* Estado de hoy */}
        <section className="rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[16px] font-bold tracking-tight">Cerrado hoy</h2>
              <p className="mt-0.5 text-[13px] text-muted">
                Si lo activás, la cara pública avisa que hoy no se toman pedidos (no bloquea el menú).
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={cerrado}
              aria-label="Cerrado hoy"
              onClick={() => setCerrado((v) => !v)}
              className={`relative h-9 w-16 shrink-0 rounded-full transition-colors ${cerrado ? 'bg-terra' : 'bg-line'}`}
            >
              <span
                className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${cerrado ? 'left-8' : 'left-1'}`}
              />
            </button>
            <input type="hidden" name="cerradoHoy" value={cerrado ? 'on' : ''} />
          </div>
        </section>

        {/* Guardar */}
        <div className="flex items-center justify-between gap-4">
          <div aria-live="polite">
            {estado.estado === 'pendiente' && (
              <p className="text-[13px] font-semibold text-olive-700">{estado.mensaje}</p>
            )}
            {estado.estado === 'error' && errores.form && (
              <p className="text-[13px] font-semibold text-terra">{errores.form}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={pendiente}
            className="h-[52px] rounded-xl bg-olive-600 px-8 font-display text-[15px] font-bold text-cream disabled:opacity-60"
          >
            Guardar cambios
          </button>
        </div>
      </form>
    </div>
  );
}
