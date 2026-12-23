// Dominio del fichaje (VO-30, RRHH). Lógica pura, sin DB, para testear el armado
// de jornadas a partir de las marcas crudas de entrada/salida. Los minutos se
// calculan por diferencia de instantes (UTC-safe); el formateo a hora de Córdoba
// va en la vista.

export type TipoMarca = 'entrada' | 'salida';

export interface Marca {
  tipo: TipoMarca;
  momento: Date;
}

export interface Jornada {
  entrada: Date;
  salida: Date | null; // null = jornada abierta (todavía adentro)
  minutos: number | null; // null mientras la jornada esté abierta
}

function porMomento(a: Marca, b: Marca): number {
  return a.momento.getTime() - b.momento.getTime();
}

/**
 * Empareja las marcas de UN empleado en jornadas entrada→salida (el caller
 * filtra por empleado). Ordena por momento y maneja los casos sucios que el admin
 * corrige después (VO-31, olvidos):
 *  - entrada sin salida siguiente → jornada abierta (salida null, minutos null)
 *  - dos entradas seguidas → la primera queda abierta, la segunda abre otra
 *  - salida sin entrada previa → marca huérfana, se ignora
 */
export function derivarJornadas(marcas: Marca[]): Jornada[] {
  const ordenadas = [...marcas].sort(porMomento);
  const jornadas: Jornada[] = [];
  let entradaAbierta: Date | null = null;

  for (const m of ordenadas) {
    if (m.tipo === 'entrada') {
      // Una entrada nueva con otra sin cerrar deja la anterior como jornada abierta.
      if (entradaAbierta !== null) {
        jornadas.push({ entrada: entradaAbierta, salida: null, minutos: null });
      }
      entradaAbierta = m.momento;
    } else if (entradaAbierta !== null) {
      const minutos = Math.max(
        0,
        Math.round((m.momento.getTime() - entradaAbierta.getTime()) / 60_000),
      );
      jornadas.push({ entrada: entradaAbierta, salida: m.momento, minutos });
      entradaAbierta = null;
    }
    // salida sin entrada abierta: marca huérfana, se ignora.
  }

  // Entrada sin salida al final: jornada abierta (sigue adentro).
  if (entradaAbierta !== null) {
    jornadas.push({ entrada: entradaAbierta, salida: null, minutos: null });
  }
  return jornadas;
}

/**
 * Próxima acción de fichaje según la última marca: si la última fue entrada, ahora
 * corresponde salida; si no hay marcas o la última fue salida, corresponde entrada.
 */
export function proximaAccion(marcas: Marca[]): TipoMarca {
  if (marcas.length === 0) return 'entrada';
  const ultima = [...marcas].sort(porMomento).at(-1);
  return ultima?.tipo === 'entrada' ? 'salida' : 'entrada';
}

/** Total de minutos trabajados: solo las jornadas cerradas cuentan. */
export function totalMinutos(jornadas: Jornada[]): number {
  return jornadas.reduce((acc, j) => acc + (j.minutos ?? 0), 0);
}
