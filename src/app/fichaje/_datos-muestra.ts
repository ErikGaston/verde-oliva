import type { Marca } from '@/lib/rrhh/fichaje';
import { EMPLEADOS_MUESTRA } from '../admin/(panel)/empleados/_datos-muestra';

// Empleado tal como lo muestra el kiosco: solo id + nombre (nunca el PIN).
export type EmpleadoFichaje = { id: number; nombre: string };

// Solo fichan los empleados activos (VO-29).
export const EMPLEADOS_FICHAJE: EmpleadoFichaje[] = EMPLEADOS_MUESTRA.filter((e) => e.activo).map(
  (e) => ({ id: e.id, nombre: e.nombre }),
);

// ⚠️ DATOS DE MUESTRA — marcas del día para que el kiosco demuestre Entrada vs
// Salida según el estado de cada uno. Fecha fija (jueves 2026-12-22). En VO-1 las
// marcas salen de la base y el estado lo recalcula el servidor.
function hoyA(hhmm: string): Date {
  return new Date(`2026-12-22T${hhmm}:00-03:00`);
}

export const MARCAS_MUESTRA: Record<number, Marca[]> = {
  // Gabi: entró y no salió → próxima = salida.
  1: [{ tipo: 'entrada', momento: hoyA('18:00') }],
  // Lucía: entró y salió → próxima = entrada.
  2: [
    { tipo: 'entrada', momento: hoyA('17:30') },
    { tipo: 'salida', momento: hoyA('21:00') },
  ],
  // Martín: sin marcas hoy → próxima = entrada.
  3: [],
};
