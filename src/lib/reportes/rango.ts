import { esDia, sumarDias } from '../fechas';

// Rango de fechas del reporte de ventas (VO-12). Lo maneja la URL (?desde&hasta,
// días de Córdoba "yyyy-mm-dd"), así cada rango lee sus propios pedidos y la
// exportación usa exactamente el mismo. Lógica pura: `hoy` entra por parámetro.

export interface Rango {
  desde: string;
  hasta: string; // inclusive
}

export interface RangosRapidos {
  hoy: Rango;
  mes: Rango; // del 1 hasta hoy
  pasado: Rango; // mes anterior completo
}

export function rangosRapidos(hoy: string): RangosRapidos {
  const primero = `${hoy.slice(0, 7)}-01`;
  const finPasado = sumarDias(primero, -1);
  return {
    hoy: { desde: hoy, hasta: hoy },
    mes: { desde: primero, hasta: hoy },
    pasado: { desde: `${finPasado.slice(0, 7)}-01`, hasta: finPasado },
  };
}

/**
 * Rango pedido por URL. Sin fechas válidas, el mes en curso; si vienen cruzadas,
 * se dan vuelta en vez de devolver un reporte vacío.
 */
export function leerRango(desde: string | null, hasta: string | null, hoy: string): Rango {
  const mes = rangosRapidos(hoy).mes;
  if (!desde || !hasta || !esDia(desde) || !esDia(hasta)) return mes;
  return desde <= hasta ? { desde, hasta } : { desde: hasta, hasta: desde };
}

export function mismoRango(a: Rango, b: Rango): boolean {
  return a.desde === b.desde && a.hasta === b.hasta;
}
