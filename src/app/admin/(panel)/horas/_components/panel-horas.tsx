'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatearFechaHoraCordoba } from '@/lib/fechas';
import { formatearHoras, type ReporteEmpleado } from '@/lib/rrhh/reporte-horas';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

type Mes = { anio: number; mes: number };

// "HH:mm" en zona Córdoba a partir del instante.
function hora(d: Date): string {
  return formatearFechaHoraCordoba(d).split(' ')[1] ?? '';
}

// "yyyy-mm-dd" → "dd/mm".
function diaCorto(dia: string): string {
  const [, m, d] = dia.split('-');
  return `${d}/${m}`;
}

// Mes vecino (delta ±1), con el año rotando en los bordes.
function moverMes({ anio, mes }: Mes, delta: number): Mes {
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
}

function hrefMes({ anio, mes }: Mes): string {
  return `/admin/horas?anio=${anio}&mes=${mes}`;
}

interface Props {
  reporte: ReporteEmpleado[];
  mes: Mes;
  mesActual: Mes;
}

// El mes lo maneja la URL (?anio&mes): así cada mes lee sus propias marcas del
// servidor y queda enlazable. El reporte ya viene calculado desde la page.
export function PanelHoras({ reporte, mes, mesActual }: Props) {
  const [expandido, setExpandido] = useState<number | null>(null);

  const hayDatos = reporte.some((r) => r.dias.length > 0);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex flex-wrap items-end justify-between gap-3 px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:px-4 celular:pb-3 celular:pt-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Reporte de horas</h1>
          <p className="text-[14px] text-muted">Horas trabajadas por empleado, para la liquidación del mes.</p>
        </div>

        <div className="flex items-center gap-2 celular:flex-wrap">
          {/* Navegador de mes (por URL) */}
          <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1 celular:w-full celular:justify-between">
            <Link
              href={hrefMes(moverMes(mes, -1))}
              aria-label="Mes anterior"
              className="grid h-11 w-11 place-items-center rounded-lg hover:bg-cream"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </Link>
            <span className="min-w-[150px] text-center font-display text-[16px] font-bold">
              {MESES[mes.mes - 1]} {mes.anio}
            </span>
            <Link
              href={hrefMes(moverMes(mes, 1))}
              aria-label="Mes siguiente"
              className="grid h-11 w-11 place-items-center rounded-lg hover:bg-cream"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </Link>
          </div>
          <Link
            href={hrefMes(mesActual)}
            className="grid h-12 place-items-center rounded-xl border border-line bg-surface px-4 font-display text-[14px] font-bold hover:bg-cream celular:whitespace-nowrap"
          >
            Este mes
          </Link>

          {/* Export a .xlsx: descarga directa desde el route handler (verifica admin). */}
          <a
            href={`/admin/horas/export?anio=${mes.anio}&mes=${mes.mes}`}
            className="flex h-12 items-center gap-2 rounded-xl bg-olive-600 px-5 font-display text-[15px] font-bold text-cream hover:bg-olive-700 celular:flex-1 celular:justify-center celular:px-3 celular:whitespace-nowrap"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
            </svg>
            Exportar a Excel
          </a>
        </div>
      </header>

      <div className="flex flex-1 flex-col px-7 pb-6 celular:px-4">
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
                      className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-cream celular:px-4"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-olive-100 font-bold text-olive-700">
                        {emp.nombre.trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="contents celular:flex celular:min-w-0 celular:flex-1 celular:flex-col">
                        <span className="flex-1 font-semibold celular:flex-none">{emp.nombre}</span>
                        <span className="text-[13px] text-muted">
                          {emp.dias.length} {emp.dias.length === 1 ? 'día' : 'días'}
                        </span>
                      </span>
                      <span className="w-28 text-right font-display text-[20px] font-extrabold tracking-tight celular:w-auto celular:text-[18px] celular:whitespace-nowrap">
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
                      <div className="border-t border-line bg-cream/50 px-5 py-2 celular:px-4">
                        {emp.dias.length === 0 ? (
                          <p className="py-2 text-[13.5px] text-muted">No fichó en este mes.</p>
                        ) : (
                          emp.dias.map((d) => (
                            <div
                              key={d.dia}
                              className="flex items-center gap-4 border-b border-line/60 py-2 text-[14px] last:border-b-0 celular:gap-3"
                            >
                              <span className="w-14 font-semibold celular:w-11 celular:shrink-0">{diaCorto(d.dia)}</span>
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
                              <span className="w-20 text-right font-semibold celular:w-auto celular:shrink-0 celular:whitespace-nowrap">{formatearHoras(d.minutos)}</span>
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
