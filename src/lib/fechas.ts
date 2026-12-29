// Formateo de fechas/horas en la zona del local. Regla dura del proyecto: nunca
// calcular ni mostrar fechas en UTC (el legacy parcheaba sumando 3 h a mano). Se
// usa la zona explícita con Intl, que es correcto sin importar la zona del server.
// Ver docs/tecnico/modelo-de-datos.md § "Fechas y zona horaria".

export const ZONA_LOCAL = 'America/Argentina/Cordoba';

function partesCordoba(d: Date): Record<string, string> {
  const f = new Intl.DateTimeFormat('es-AR', {
    timeZone: ZONA_LOCAL,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const o: Record<string, string> = {};
  for (const p of f.formatToParts(d)) {
    if (p.type !== 'literal') o[p.type] = p.value;
  }
  return o;
}

/** "22/12/2026" en zona Córdoba. */
export function formatearFechaCordoba(d: Date): string {
  const p = partesCordoba(d);
  return `${p.day}/${p.month}/${p.year}`;
}

/** "22/12/2026 20:30" en zona Córdoba (24 h). */
export function formatearFechaHoraCordoba(d: Date): string {
  const p = partesCordoba(d);
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

/** Día local en Córdoba como "yyyy-mm-dd", para filtrar o agrupar por día. */
export function diaCordoba(d: Date): string {
  const p = partesCordoba(d);
  return `${p.year}-${p.month}-${p.day}`;
}

/**
 * Hora local (0-23) en Córdoba, para agrupar por hora del día (horas pico).
 * El `% 24` cubre que algunos motores devuelven "24" para la medianoche.
 */
export function horaCordoba(d: Date): number {
  return Number(partesCordoba(d).hour) % 24;
}

// Córdoba es UTC-3 fijo, sin horario de verano (mismo criterio que `marcasDelMes`).
const DESFASE_CORDOBA = '-03:00';

/** true si el texto es un día real en formato "yyyy-mm-dd" (rechaza "2026-02-31"). */
export function esDia(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const d = new Date(`${texto}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === texto;
}

/** Instante en que empieza el día local "yyyy-mm-dd" (00:00 en Córdoba). */
export function inicioDiaCordoba(dia: string): Date {
  return new Date(`${dia}T00:00:00${DESFASE_CORDOBA}`);
}

/** Suma (o resta) días a un "yyyy-mm-dd". Opera sobre el calendario, sin zona. */
export function sumarDias(dia: string, dias: number): string {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}
