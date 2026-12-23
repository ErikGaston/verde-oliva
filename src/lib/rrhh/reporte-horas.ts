// Reporte de horas mensual para la liquidación (VO-31, RRHH). Lógica pura, sin
// DB. Toma las marcas crudas, arma las jornadas (dominio de fichaje.ts) y las
// agrupa por empleado y por día. Gabi liquida por el TOTAL del mes (D8); el
// detalle por día es para control.

import { diaCordoba } from '@/lib/fechas';
import { derivarJornadas, type Jornada, type Marca, totalMinutos } from './fichaje';

// Una marca con su empleado (en la base: fichajes join empleados).
export interface MarcaEmpleado extends Marca {
  empleadoId: number;
}

export interface DiaTrabajado {
  dia: string; // "yyyy-mm-dd" en zona Córdoba
  jornadas: Jornada[];
  minutos: number; // total del día (solo jornadas cerradas)
}

export interface ReporteEmpleado {
  empleadoId: number;
  nombre: string;
  totalMinutos: number;
  dias: DiaTrabajado[];
}

/**
 * Reporte del mes (anio, mes 1-12) para cada empleado. Las jornadas se arman
 * sobre TODAS las marcas del mes del empleado (así un turno que cruza medianoche
 * se empareja bien), y después cada jornada se asigna al día de su entrada.
 * Devuelve todos los empleados pasados, incluso los que no ficharon (total 0).
 */
export function reporteDeHoras(
  marcas: MarcaEmpleado[],
  empleados: { id: number; nombre: string }[],
  anio: number,
  mes: number,
): ReporteEmpleado[] {
  const prefijo = `${anio}-${String(mes).padStart(2, '0')}`;
  const delMes = marcas.filter((m) => diaCordoba(m.momento).startsWith(prefijo));

  return empleados.map((emp) => {
    const suyas = delMes.filter((m) => m.empleadoId === emp.id);
    const jornadas = derivarJornadas(suyas);

    const porDia = new Map<string, Jornada[]>();
    for (const j of jornadas) {
      const dia = diaCordoba(j.entrada);
      const arr = porDia.get(dia) ?? [];
      arr.push(j);
      porDia.set(dia, arr);
    }

    const dias: DiaTrabajado[] = [...porDia.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dia, js]) => ({ dia, jornadas: js, minutos: totalMinutos(js) }));

    const total = dias.reduce((acc, d) => acc + d.minutos, 0);
    return { empleadoId: emp.id, nombre: emp.nombre, totalMinutos: total, dias };
  });
}

/** Minutos a "Xh YYm" para mostrar (ej. 545 → "9h 05m"). */
export function formatearHoras(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}
