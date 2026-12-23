import type { MarcaEmpleado } from '@/lib/rrhh/reporte-horas';
import { EMPLEADOS_MUESTRA } from '../empleados/_datos-muestra';

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1). Los
// instantes llevan offset -03:00 (Córdoba) para que el día/hora local sean los
// correctos. Son marcas de fichaje de diciembre 2026 (la rotisería cierra tarde,
// así que hay turnos que cruzan la medianoche).

// Solo los empleados activos fichan (el inactivo de VO-29 no aparece).
export const EMPLEADOS_ACTIVOS = EMPLEADOS_MUESTRA.filter((e) => e.activo).map((e) => ({
  id: e.id,
  nombre: e.nombre,
}));

// Mes por defecto del tablero: el de las marcas de muestra (estático, no depende
// de la fecha actual → seguro con cacheComponents en el prerender).
export const MES_MUESTRA = { anio: 2026, mes: 12 };

export const MARCAS_MUESTRA: MarcaEmpleado[] = [
  // Gabi (id 1): tres turnos, uno cruza la medianoche.
  { empleadoId: 1, tipo: 'entrada', momento: new Date('2026-12-18T18:00:00-03:00') },
  { empleadoId: 1, tipo: 'salida', momento: new Date('2026-12-19T00:30:00-03:00') },
  { empleadoId: 1, tipo: 'entrada', momento: new Date('2026-12-20T18:05:00-03:00') },
  { empleadoId: 1, tipo: 'salida', momento: new Date('2026-12-21T00:15:00-03:00') },
  { empleadoId: 1, tipo: 'entrada', momento: new Date('2026-12-22T11:00:00-03:00') },
  { empleadoId: 1, tipo: 'salida', momento: new Date('2026-12-22T15:00:00-03:00') },

  // Lucía (id 2): dos turnos de día cerrados.
  { empleadoId: 2, tipo: 'entrada', momento: new Date('2026-12-18T10:00:00-03:00') },
  { empleadoId: 2, tipo: 'salida', momento: new Date('2026-12-18T15:30:00-03:00') },
  { empleadoId: 2, tipo: 'entrada', momento: new Date('2026-12-19T10:00:00-03:00') },
  { empleadoId: 2, tipo: 'salida', momento: new Date('2026-12-19T15:00:00-03:00') },

  // Martín (id 3): un turno cerrado y uno ABIERTO (se olvidó de marcar salida).
  { empleadoId: 3, tipo: 'entrada', momento: new Date('2026-12-20T19:00:00-03:00') },
  { empleadoId: 3, tipo: 'salida', momento: new Date('2026-12-21T00:00:00-03:00') },
  { empleadoId: 3, tipo: 'entrada', momento: new Date('2026-12-22T19:00:00-03:00') },
];
