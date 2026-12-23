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
