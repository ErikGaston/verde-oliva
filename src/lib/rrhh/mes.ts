import { diaCordoba } from '../fechas';

// Mes del reporte de horas, tal como viaja en la URL (?anio&mes).
export type Mes = { anio: number; mes: number }; // mes 1-12

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

/** Mes de Córdoba en el que cae un instante. */
export function mesCordoba(d: Date): Mes {
  const [anio, mes] = diaCordoba(d).split('-');
  return { anio: Number(anio), mes: Number(mes) };
}

/** Mes vecino (delta ±1), con el año rotando en los bordes. */
export function moverMes({ anio, mes }: Mes, delta: 1 | -1): Mes {
  const m = mes + delta;
  if (m < 1) return { anio: anio - 1, mes: 12 };
  if (m > 12) return { anio: anio + 1, mes: 1 };
  return { anio, mes: m };
}

type Parametro = string | string[] | undefined;

function aEntero(v: Parametro): number | null {
  const s = Array.isArray(v) ? v[0] : v;
  const n = Number(s);
  return s !== undefined && Number.isInteger(n) ? n : null;
}

/** El mes pedido en la URL; lo que falta o no es válido se completa con el actual. */
export function leerMes(params: { anio?: Parametro; mes?: Parametro }, actual: Mes): Mes {
  const mes = aEntero(params.mes);
  return {
    anio: aEntero(params.anio) ?? actual.anio,
    mes: mes !== null && mes >= 1 && mes <= 12 ? mes : actual.mes,
  };
}
