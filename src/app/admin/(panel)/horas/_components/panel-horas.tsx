'use client';

import { useActionState, useState } from 'react';
import { diaCordoba, formatearFechaHoraCordoba } from '@/lib/fechas';
import {
  formatearHoras,
  type MarcaEmpleado,
  reporteDeHoras,
} from '@/lib/rrhh/reporte-horas';
import { exportarHoras, type ResultadoExportHoras } from '../acciones';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const INICIAL: ResultadoExportHoras = { estado: 'inicial' };

// "HH:mm" en zona Córdoba a partir del instante.
function hora(d: Date): string {
  return formatearFechaHoraCordoba(d).split(' ')[1] ?? '';
}

// "yyyy-mm-dd" → "dd/mm".
function diaCorto(dia: string): string {
  const [, m, d] = dia.split('-');
  return `${d}/${m}`;
}

interface Props {
  empleados: { id: number; nombre: string }[];
  marcas: MarcaEmpleado[];
  mesInicial: { anio: number; mes: number };
}

export function PanelHoras({ empleados, marcas, mesInicial }: Props) {
  const [mes, setMes] = useState(mesInicial);
  const [expandido, setExpandido] = useState<number | null>(null);
  const [resultado, exportar, exportando] = useActionState(exportarHoras, INICIAL);

  const reporte = reporteDeHoras(marcas, empleados, mes.anio, mes.mes);
  const hayDatos = reporte.some((r) => r.dias.length > 0);

  function mover(delta: number) {
    setExpandido(null);
    setMes(({ anio, mes }) => {
      let m = mes + delta;
      let a = anio;
      if (m < 1) {
        m = 12;
        a -= 1;
      } else if (m > 12) {
        m = 1;
        a += 1;
      }
      return { anio: a, mes: m };
    });
  }

  function irEsteMes() {
    setExpandido(null);
    const [a, m] = diaCordoba(new Date()).split('-');
    setMes({ anio: Number(a), mes: Number(m) });
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex flex-wrap items-end justify-between gap-3 px-7 pb-4 pt-6">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Reporte de horas</h1>
          <p className="text-[14px] text-muted">Horas trabajadas por empleado, para la liquidación del mes.</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Navegador de mes */}
          <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
            <button
              type="button"
              onClick={() => mover(-1)}
              aria-label="Mes anterior"
              className="grid h-11 w-11 place-items-center rounded-lg hover:bg-cream"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <span className="min-w-[150px] text-center font-display text-[16px] font-bold">
              {MESES[mes.mes - 1]} {mes.anio}
            </span>
            <button
              type="button"
              onClick={() => mover(1)}
              aria-label="Mes siguiente"
              className="grid h-11 w-11 place-items-center rounded-lg hover:bg-cream"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
          <button
            type="button"
            onClick={irEsteMes}
            className="h-12 rounded-xl border border-line bg-surface px-4 font-display text-[14px] font-bold hover:bg-cream"
          >
            Este mes
          </button>

          {/* Export (stub hasta VO-1) */}
          <form action={exportar}>
            <input type="hidden" name="anio" value={mes.anio} />
            <input type="hidden" name="mes" value={mes.mes} />
            <button
              type="submit"
              disabled={exportando}
              className="flex h-12 items-center gap-2 rounded-xl bg-olive-600 px-5 font-display text-[15px] font-bold text-cream disabled:opacity-60"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
              </svg>
              Exportar a Excel
            </button>
          </form>
        </div>
      </header>

      {resultado.estado !== 'inicial' && (
        <div
          className={`mx-7 mb-3 rounded-xl border px-4 py-2.5 text-[13.5px] ${
            resultado.estado === 'error'
              ? 'border-red-200 bg-red-100 text-red-700'
              : 'border-line bg-cream text-amber'
          }`}
          role="status"
        >
          {resultado.mensaje}
        </div>
      )}

      <div className="flex flex-1 flex-col px-7 pb-6">
        <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
          {hayDatos ? (
            <div className="flex-1 overflow-y-auto">
              {reporte.map((emp, i) => {
                const abierto = expandido === emp.empleadoId;
                return (
                  <div key={emp.empleadoId} className={i < reporte.length - 1 ? 'border-b border-line' : ''}>
                    <button
                      type="button"
                      onClick={() => setExpandido(abierto ? null : emp.empleadoId)}
                      aria-expanded={abierto}
                      className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-cream"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-olive-100 font-bold text-olive-700">
                        {emp.nombre.trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="flex-1 font-semibold">{emp.nombre}</span>
                      <span className="text-[13px] text-muted">
                        {emp.dias.length} {emp.dias.length === 1 ? 'día' : 'días'}
                      </span>
                      <span className="w-28 text-right font-display text-[20px] font-extrabold tracking-tight">
                        {formatearHoras(emp.totalMinutos)}
                      </span>
                      <svg
                        className={`h-5 w-5 shrink-0 text-muted transition-transform ${abierto ? 'rotate-180' : ''}`}
                        viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </button>

                    {abierto && (
                      <div className="border-t border-line bg-cream/50 px-5 py-2">
                        {emp.dias.length === 0 ? (
                          <p className="py-2 text-[13.5px] text-muted">No fichó en este mes.</p>
                        ) : (
                          emp.dias.map((d) => (
                            <div
                              key={d.dia}
                              className="flex items-center gap-4 border-b border-line/60 py-2 text-[14px] last:border-b-0"
                            >
                              <span className="w-14 font-semibold">{diaCorto(d.dia)}</span>
                              <span className="flex-1 text-muted">
                                {d.jornadas.map((j, k) => (
                                  <span key={k} className="mr-3 inline-block">
                                    {hora(j.entrada)}
                                    {' – '}
                                    {j.salida ? (
                                      hora(j.salida)
                                    ) : (
                                      <span className="font-semibold text-amber">sin cerrar</span>
                                    )}
                                  </span>
                                ))}
                              </span>
                              <span className="w-20 text-right font-semibold">{formatearHoras(d.minutos)}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid flex-1 place-items-center p-10 text-center">
              <div>
                <p className="font-display text-[18px] font-bold">Sin fichajes en {MESES[mes.mes - 1]}</p>
                <p className="mt-1 text-[14px] text-muted">
                  Cuando los empleados fichen entrada y salida desde el POS, las horas aparecen acá.
                </p>
              </div>
            </div>
          )}

          <p className="border-t border-line px-5 py-3 text-[12.5px] text-muted">
            El total del mes es lo que se liquida. Un turno sin salida marcada queda abierto y no suma horas hasta corregirlo.
          </p>
        </div>
      </div>
    </div>
  );
}
