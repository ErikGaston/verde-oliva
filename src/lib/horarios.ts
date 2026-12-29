import { diaCordoba, ZONA_LOCAL } from './fechas';

// Horarios de atención del local y cálculo de "¿abierto ahora?" en zona Córdoba.
// Regla dura del proyecto: nunca calcular la hora local con UTC a mano; se usa
// Intl con la zona explícita (ver fechas.ts). Lógica pura y testeable: la UI
// (landing/menú) solo muestra lo que devuelve estadoDeAtencion.

// 0 = domingo ... 6 = sábado (igual que Date.getDay, pero resuelto en Córdoba).
export type DiaSemana = 0 | 1 | 2 | 3 | 4 | 5 | 6;

// Un tramo de atención, en minutos desde la medianoche. Si cierraMin < abreMin,
// el tramo cruza la medianoche (ej. 20:00–00:30 = { abreMin: 1200, cierraMin: 30 }).
export interface Tramo {
  readonly abreMin: number;
  readonly cierraMin: number;
}

// Horario semanal: por cada día, los tramos en que abre. Día sin tramos = cerrado.
export type HorarioSemanal = Readonly<Record<DiaSemana, readonly Tramo[]>>;

export interface EstadoAtencion {
  abierto: boolean;
  titulo: string; // "Abierto" | "Cerrado"
  detalle: string; // "Cerramos 00:30" | "Abrimos hoy 20:00" | "Cerrado hoy" | …
}

const NOMBRE_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] as const;

const MAPA_DIA: Record<string, DiaSemana> = {
  Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6,
};

/** Día de la semana y minuto del día (0-1439) de `d` resueltos en zona Córdoba. */
function momentoCordoba(d: Date): { dia: DiaSemana; min: number } {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONA_LOCAL,
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const partes = f.formatToParts(d);
  const wd = partes.find((p) => p.type === 'weekday')?.value ?? 'Sunday';
  const hora = Number(partes.find((p) => p.type === 'hour')?.value ?? '0');
  const minuto = Number(partes.find((p) => p.type === 'minute')?.value ?? '0');
  return { dia: MAPA_DIA[wd] ?? 0, min: hora * 60 + minuto };
}

/** "HH:MM" (24h) a partir de minutos desde la medianoche. */
export function minutosAHora(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = ((min % 60) + 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Minutos desde la medianoche a partir de "HH:MM"/"H:MM", o null si no es válido. */
export function horaAMinutos(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** Un tramo es válido si abre y cierra caen dentro del día (0-1439) y no son iguales. */
export function tramoValido(t: Tramo): boolean {
  const ok = (n: number) => Number.isInteger(n) && n >= 0 && n <= 1439;
  return ok(t.abreMin) && ok(t.cierraMin) && t.abreMin !== t.cierraMin;
}

// Alias interno (los helpers de abajo ya usaban este nombre).
const hhmm = minutosAHora;

const diaAnterior = (d: DiaSemana): DiaSemana => (((d + 6) % 7) as DiaSemana);

/** ¿El local está abierto en el día/minuto dados (sin contar el override manual)? */
function estaAbierto(h: HorarioSemanal, dia: DiaSemana, min: number): boolean {
  for (const t of h[dia]) {
    if (t.abreMin <= t.cierraMin) {
      if (min >= t.abreMin && min < t.cierraMin) return true;
    } else if (min >= t.abreMin) {
      return true; // parte nocturna del tramo que cruza medianoche
    }
  }
  // Cola después de medianoche de un tramo que arrancó ayer.
  for (const t of h[diaAnterior(dia)]) {
    if (t.abreMin > t.cierraMin && min < t.cierraMin) return true;
  }
  return false;
}

/** Minuto de cierre del tramo que está activo ahora, o null si está cerrado. */
function cierreActual(h: HorarioSemanal, dia: DiaSemana, min: number): number | null {
  for (const t of h[dia]) {
    if (t.abreMin <= t.cierraMin) {
      if (min >= t.abreMin && min < t.cierraMin) return t.cierraMin;
    } else if (min >= t.abreMin) {
      return t.cierraMin;
    }
  }
  for (const t of h[diaAnterior(dia)]) {
    if (t.abreMin > t.cierraMin && min < t.cierraMin) return t.cierraMin;
  }
  return null;
}

/** Texto de la próxima apertura, o null si no abre nunca. */
function proximaApertura(h: HorarioSemanal, dia: DiaSemana, min: number): string | null {
  const hoy = h[dia].filter((t) => t.abreMin > min).map((t) => t.abreMin);
  if (hoy.length > 0) return `Abrimos hoy ${hhmm(Math.min(...hoy))}`;
  for (let i = 1; i <= 7; i++) {
    const d = (((dia + i) % 7) as DiaSemana);
    if (h[d].length > 0) {
      const abre = Math.min(...h[d].map((t) => t.abreMin));
      const cuando = i === 1 ? 'mañana' : `el ${NOMBRE_DIA[d]}`;
      return `Abrimos ${cuando} ${hhmm(abre)}`;
    }
  }
  return null;
}

/**
 * Estado de atención del local en el instante `ahora` (zona Córdoba).
 * `cerradoHoy` es el override manual del operador (VO-22): si está activo, el
 * local figura cerrado aunque el horario diga lo contrario.
 */
export function estadoDeAtencion(
  horarios: HorarioSemanal,
  cerradoHoy: boolean,
  ahora: Date,
): EstadoAtencion {
  if (cerradoHoy) {
    return { abierto: false, titulo: 'Cerrado', detalle: 'Cerrado hoy' };
  }
  const { dia, min } = momentoCordoba(ahora);
  if (estaAbierto(horarios, dia, min)) {
    const cierre = cierreActual(horarios, dia, min);
    return {
      abierto: true,
      titulo: 'Abierto',
      detalle: cierre != null ? `Cerramos ${hhmm(cierre)}` : 'Abierto ahora',
    };
  }
  return {
    abierto: false,
    titulo: 'Cerrado',
    detalle: proximaApertura(horarios, dia, min) ?? 'Cerrado',
  };
}

/**
 * Texto del aviso de "cerrado" para la cara pública, o undefined si está abierto.
 * Evita la redundancia "Cerrado · Cerrado hoy" cuando el detalle ya arranca con
 * "Cerrado".
 */
export function avisoCerrado(estado: EstadoAtencion): string | undefined {
  if (estado.abierto) return undefined;
  return estado.detalle.startsWith('Cerrado') ? estado.detalle : `Cerrado · ${estado.detalle}`;
}

// El local trabaja de noche y cierra pasada la medianoche: hasta esta hora, todavía
// es la jornada del día anterior.
const CORTE_JORNADA_MS = 5 * 60 * 60 * 1000;

/**
 * Jornada de trabajo ("yyyy-mm-dd") a la que pertenece un instante: el martes a las
 * 00:20 todavía es la jornada del lunes. La usa "cerrado hoy".
 */
export function jornadaDe(d: Date): string {
  return diaCordoba(new Date(d.getTime() - CORTE_JORNADA_MS));
}

/** Los 7 días guardados (índice 0 = domingo) como `HorarioSemanal`. */
export function aHorarioSemanal(dias: readonly (readonly Tramo[])[]): HorarioSemanal {
  return {
    0: dias[0] ?? [],
    1: dias[1] ?? [],
    2: dias[2] ?? [],
    3: dias[3] ?? [],
    4: dias[4] ?? [],
    5: dias[5] ?? [],
    6: dias[6] ?? [],
  };
}

/** Inversa de `aHorarioSemanal`: la forma que edita y guarda la configuración. */
export function horariosComoLista(h: HorarioSemanal): Tramo[][] {
  return ([0, 1, 2, 3, 4, 5, 6] as const).map((d) => h[d].map((t) => ({ ...t })));
}

/** Resumen legible del horario para mostrar (ej. "Todos los días 20:00 a 00:30"). */
export function textoHorario(h: HorarioSemanal): string {
  const dias: DiaSemana[] = [0, 1, 2, 3, 4, 5, 6];
  const firma = (d: DiaSemana) => h[d].map((t) => `${t.abreMin}-${t.cierraMin}`).join(',');
  const tramo = (t: Tramo) => `${hhmm(t.abreMin)} a ${hhmm(t.cierraMin)}`;

  if (dias.every((d) => firma(d) === firma(0)) && h[0].length > 0) {
    return `Todos los días ${h[0].map(tramo).join(', ')}`;
  }
  const abiertos = dias.filter((d) => h[d].length > 0);
  if (abiertos.length === 0) return 'Cerrado';
  return abiertos
    .map((d) => `${NOMBRE_DIA[d].slice(0, 3)} ${h[d].map(tramo).join(', ')}`)
    .join(' · ');
}
