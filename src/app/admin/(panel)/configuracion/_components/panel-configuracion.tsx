'use client';

import { useActionState, useId, useState } from 'react';
import { horaAMinutos, minutosAHora } from '@/lib/horarios';
import type { ConfigLocalInput } from '@/lib/validaciones/config';
import { guardarConfig, type ResultadoConfig } from '../acciones';

const estadoInicial: ResultadoConfig = { estado: 'inicial' };

const campo =
  'mt-1.5 h-[52px] w-full rounded-xl border border-line bg-cream px-4 text-[16px] outline-none focus:border-olive-400';
const etiqueta = 'text-[13px] font-semibold text-muted';
const errorTxt = 'mt-1 text-[13px] text-terra';

// Índice 0=domingo … 6=sábado (igual que el dominio de horarios).
const DIAS_NOMBRE = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] as const;

// Tramo en el editor: horas como "HH:MM" (lo que entra/sale de <input type="time">).
type TramoStr = { abre: string; cierra: string };

function tramosDesdeConfig(horarios: ConfigLocalInput['horarios']): TramoStr[][] {
  return horarios.map((dia) =>
    dia.map((t) => ({ abre: minutosAHora(t.abreMin), cierra: minutosAHora(t.cierraMin) })),
  );
}

// Serializa el editor al formato del schema (minutos). Una hora vacía viaja como
// null, para que el servidor avise en vez de descartar el tramo en silencio.
function serializar(horarios: TramoStr[][]): string {
  const payload = horarios.map((dia) =>
    dia.map((t) => ({ abreMin: horaAMinutos(t.abre), cierraMin: horaAMinutos(t.cierra) })),
  );
  return JSON.stringify(payload);
}

// Lo que se está escribiendo. Los campos son controlados a propósito: React limpia los
// no controlados cuando termina la acción, y se perdería lo escrito si algo no valida.
interface Borrador {
  nombre: string;
  direccion: string;
  whatsapp: string;
  minimo: string;
  cerradoHoy: boolean;
  horarios: TramoStr[][];
}

function borradorDesde(config: ConfigLocalInput): Borrador {
  return {
    nombre: config.nombre,
    direccion: config.direccion,
    whatsapp: config.whatsapp,
    minimo: config.minimoPedidoCentavos ? String(Math.round(config.minimoPedidoCentavos / 100)) : '',
    cerradoHoy: config.cerradoHoy,
    horarios: tramosDesdeConfig(config.horarios),
  };
}

export function PanelConfiguracion({
  config,
  version,
}: {
  config: ConfigLocalInput;
  // Cambia cuando cambia lo guardado; null si nunca se guardó.
  version: string | null;
}) {
  const id = useId();
  const [estado, action, pendiente] = useActionState(guardarConfig, estadoInicial);
  const [borrador, setBorrador] = useState(() => borradorDesde(config));
  // Al guardar (acá o en otra terminal) llega una versión nueva: el form pasa a
  // mostrar lo que quedó guardado (ajuste en el render, sin useEffect).
  const [versionPrevia, setVersionPrevia] = useState(version);
  if (version !== versionPrevia) {
    setVersionPrevia(version);
    setBorrador(borradorDesde(config));
  }
  const sinGuardar = JSON.stringify(borrador) !== JSON.stringify(borradorDesde(config));
  const { horarios, cerradoHoy: cerrado } = borrador;

  const cambiar = (cambios: Partial<Borrador>) => setBorrador((prev) => ({ ...prev, ...cambios }));
  const setHorarios = (fn: (prev: TramoStr[][]) => TramoStr[][]) =>
    setBorrador((prev) => ({ ...prev, horarios: fn(prev.horarios) }));

  const errores = estado.estado === 'error' ? estado.errores : {};

  // Edición inmutable del horario de un día.
  const editarDia = (dia: number, fn: (tramos: TramoStr[]) => TramoStr[]) =>
    setHorarios((prev) => prev.map((d, i) => (i === dia ? fn(d) : d)));

  const setHora = (dia: number, idx: number, campoHora: 'abre' | 'cierra', valor: string) =>
    editarDia(dia, (tramos) => tramos.map((t, i) => (i === idx ? { ...t, [campoHora]: valor } : t)));

  const agregarTramo = (dia: number) =>
    editarDia(dia, (tramos) => [...tramos, { abre: '20:00', cierra: '00:30' }]);

  const quitarTramo = (dia: number, idx: number) =>
    editarDia(dia, (tramos) => tramos.filter((_, i) => i !== idx));

  // Copia los tramos de un día a los otros seis (caso común: todos iguales).
  const aplicarATodos = (dia: number) =>
    setHorarios((prev) => prev.map(() => prev[dia].map((t) => ({ ...t }))));

  return (
    <div className="no-sb flex-1 overflow-y-auto px-7 pb-7 celular:px-4 celular:pb-6">
      <form action={action} className="flex min-h-full flex-col gap-5">
        {version === null ? (
          <p className="rounded-xl border border-amber/30 bg-amber/10 px-4 py-2.5 text-[13px] text-amber">
            Todavía no guardaste la configuración. El horario que ves es de ejemplo: revisalo antes de
            guardar, porque es el que muestra la web.
          </p>
        ) : null}

        <div className="grid flex-1 grid-cols-2 gap-5 celular:flex-none celular:grid-cols-1">
          {/* Datos del local */}
          <section className="h-fit rounded-2xl border border-line bg-surface p-6 celular:p-4">
            <h2 className="font-display text-[16px] font-bold tracking-tight">Datos del local</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor={`${id}-nombre`} className={etiqueta}>Nombre del local</label>
                <input
                  id={`${id}-nombre`}
                  name="nombre"
                  value={borrador.nombre}
                  onChange={(e) => cambiar({ nombre: e.target.value })}
                  placeholder="Verde Oliva"
                  className={campo}
                />
                {errores.nombre && <p role="alert" className={errorTxt}>{errores.nombre}</p>}
              </div>
              <div>
                <label htmlFor={`${id}-direccion`} className={etiqueta}>Dirección</label>
                <input
                  id={`${id}-direccion`}
                  name="direccion"
                  value={borrador.direccion}
                  onChange={(e) => cambiar({ direccion: e.target.value })}
                  placeholder="Calle y barrio"
                  className={campo}
                />
                <p className="mt-1 text-[12.5px] text-muted">Sale en la web y en los tickets. El mapa no cambia.</p>
                {errores.direccion && <p role="alert" className={errorTxt}>{errores.direccion}</p>}
              </div>
            </div>
          </section>

          {/* Pedidos y contacto */}
          <section className="h-fit rounded-2xl border border-line bg-surface p-6 celular:p-4">
            <h2 className="font-display text-[16px] font-bold tracking-tight">Pedidos y contacto</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor={`${id}-whatsapp`} className={etiqueta}>WhatsApp destino del pedido</label>
                <input
                  id={`${id}-whatsapp`}
                  name="whatsapp"
                  inputMode="tel"
                  value={borrador.whatsapp}
                  onChange={(e) => cambiar({ whatsapp: e.target.value })}
                  placeholder="5493515550100"
                  className={campo}
                />
                <p className="mt-1 text-[12.5px] text-muted">Formato internacional: 54 9 + área + número.</p>
                {errores.whatsapp && <p role="alert" className={errorTxt}>{errores.whatsapp}</p>}
              </div>
              <div>
                <label htmlFor={`${id}-minimo`} className={etiqueta}>Mínimo de pedido (envíos)</label>
                <div className="mt-1.5 flex h-[52px] items-center rounded-xl border border-line bg-cream px-4 focus-within:border-olive-400">
                  <span className="mr-1 text-[16px] font-semibold text-muted">$</span>
                  <input
                    id={`${id}-minimo`}
                    name="minimo"
                    inputMode="numeric"
                    value={borrador.minimo}
                    onChange={(e) => cambiar({ minimo: e.target.value })}
                    placeholder="0"
                    className="flex-1 bg-transparent text-[16px] font-semibold outline-none celular:min-w-0"
                  />
                </div>
                <p className="mt-1 text-[12.5px] text-muted">0 = sin mínimo. Aplica solo a pedidos con envío.</p>
                {errores.minimoPedidoCentavos && <p role="alert" className={errorTxt}>{errores.minimoPedidoCentavos}</p>}
              </div>
            </div>
          </section>
        </div>

        {/* Horarios de atención (VO-23) */}
        <section className="rounded-2xl border border-line bg-surface p-6 celular:p-4">
          <h2 className="font-display text-[16px] font-bold tracking-tight">Horarios de atención</h2>
          <p className="mt-0.5 text-[13px] text-muted">
            Los tramos en que el local abre, por día. Un día sin tramos = cerrado. Si el cierre es
            menor que la apertura, el tramo cruza la medianoche (ej. 20:00 a 00:30).
          </p>
          {errores.horarios && <p role="alert" className={errorTxt}>{errores.horarios}</p>}

          <div className="mt-4 space-y-2.5">
            {DIAS_NOMBRE.map((nombre, dia) => (
              <div
                key={dia}
                className="flex items-start gap-4 rounded-xl border border-line bg-cream px-4 py-3 celular:flex-col celular:gap-2 celular:px-3"
              >
                <span className="w-24 shrink-0 pt-2 text-[15px] font-semibold celular:w-auto celular:pt-0">{nombre}</span>
                <div className="flex flex-1 flex-wrap items-center gap-2.5 celular:w-full celular:flex-none">
                  {horarios[dia].length === 0 && (
                    <span className="py-2 text-[14px] text-muted">Cerrado</span>
                  )}
                  {horarios[dia].map((t, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2 py-1.5 celular:w-full"
                    >
                      <input
                        type="time"
                        value={t.abre}
                        onChange={(e) => setHora(dia, idx, 'abre', e.target.value)}
                        aria-label={`${nombre}: hora de apertura`}
                        className="h-10 rounded-md border border-line bg-cream px-2 text-[15px] outline-none focus:border-olive-400 celular:h-11 celular:min-w-0 celular:flex-1 celular:px-1.5 celular:text-[16px]"
                      />
                      <span className="text-[14px] text-muted">a</span>
                      <input
                        type="time"
                        value={t.cierra}
                        onChange={(e) => setHora(dia, idx, 'cierra', e.target.value)}
                        aria-label={`${nombre}: hora de cierre`}
                        className="h-10 rounded-md border border-line bg-cream px-2 text-[15px] outline-none focus:border-olive-400 celular:h-11 celular:min-w-0 celular:flex-1 celular:px-1.5 celular:text-[16px]"
                      />
                      <button
                        type="button"
                        onClick={() => quitarTramo(dia, idx)}
                        aria-label={`Quitar este tramo de ${nombre}`}
                        className="ml-0.5 flex h-9 w-9 items-center justify-center rounded-md bg-cream text-[20px] leading-none text-terra celular:ml-0 celular:h-11 celular:w-10 celular:shrink-0"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => agregarTramo(dia)}
                    className="h-10 rounded-lg border border-line bg-surface px-3 text-[14px] font-semibold text-olive-700 celular:h-11"
                  >
                    + tramo
                  </button>
                  {horarios[dia].length > 0 && (
                    <button
                      type="button"
                      onClick={() => aplicarATodos(dia)}
                      className="h-10 rounded-lg px-3 text-[13px] font-semibold text-muted celular:h-11"
                    >
                      Aplicar a todos
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <input type="hidden" name="horarios" value={serializar(horarios)} />
        </section>

        {/* Estado de hoy */}
        <section className="rounded-2xl border border-line bg-surface p-6 celular:p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[16px] font-bold tracking-tight">Cerrado hoy</h2>
              <p className="mt-0.5 text-[13px] text-muted">
                Si lo activás, la web avisa que hoy está cerrado (el menú se sigue viendo). Se apaga solo
                al día siguiente.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={cerrado}
              aria-label="Cerrado hoy"
              onClick={() => cambiar({ cerradoHoy: !cerrado })}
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
        <div className="flex items-center justify-between gap-4 celular:flex-col celular:items-stretch">
          <div aria-live="polite">
            {estado.estado === 'ok' && !sinGuardar && !pendiente && (
              <p className="text-[13px] font-semibold text-olive-700">
                Listo, quedó guardado. La web ya muestra los datos nuevos.
              </p>
            )}
            {estado.estado === 'error' && (
              <p className="text-[13px] font-semibold text-terra">
                {errores.form ?? 'No se guardó: revisá los campos marcados.'}
              </p>
            )}
            {estado.estado !== 'error' && sinGuardar && !pendiente && (
              <p className="text-[13px] text-muted">Hay cambios sin guardar.</p>
            )}
          </div>
          <button
            type="submit"
            disabled={pendiente}
            className="h-[52px] rounded-xl bg-olive-600 px-8 font-display text-[15px] font-bold text-cream disabled:opacity-60"
          >
            {pendiente ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </div>
  );
}
