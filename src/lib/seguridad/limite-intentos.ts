// Limitador de intentos en memoria, POR PROCESO. Railway Hobby corre una sola
// instancia, así que el contador vive entre requests; no es un límite distribuido
// y se reinicia en cada deploy. Alcanza para frenar floods y fuerza bruta en un
// local; para algo distribuido haría falta un store externo (Redis/Upstash), que
// además mandaría las IPs afuera (no se justifica para un solo local).
//
// Es lógica pura (ventana fija + reloj inyectable), para poder testearla sin red
// ni tiempo real. Lo usan el middleware (límite general por IP) y `auth.ts`
// (límite estricto de login), cada uno con su propia instancia y parámetros.

export interface ResultadoLimite {
  /** true si el intento se permite; false si la clave está limitada. */
  readonly permitido: boolean;
  /** Milisegundos que faltan para que se libere (0 si está permitido). */
  readonly reintentarEnMs: number;
}

export interface Limitador {
  /** Lee el estado de `clave` sin contar un intento. */
  revisar(clave: string): ResultadoLimite;
  /** Cuenta un intento de `clave` y devuelve el estado resultante. */
  contar(clave: string): ResultadoLimite;
  /** Borra la cuenta de `clave` (p. ej. un login exitoso). */
  limpiar(clave: string): void;
}

interface Ventana {
  conteo: number;
  expiraEn: number;
}

// Tope de claves vivas: si se supera, se barren las vencidas antes de seguir, para
// que un chorro de IPs distintas no haga crecer el Map sin control.
const MAX_CLAVES = 10_000;

const PERMITIDO: ResultadoLimite = { permitido: true, reintentarEnMs: 0 };

/**
 * Ventana fija por clave: hasta `maximo` intentos cada `ventanaMs`. Alcanzado el
 * máximo, se niega hasta que la ventana (contada desde el primer intento) expire.
 * `ahora` se inyecta en los tests; por defecto es el reloj real.
 */
export function crearLimitador(
  maximo: number,
  ventanaMs: number,
  ahora: () => number = Date.now,
): Limitador {
  const cuentas = new Map<string, Ventana>();

  function barrerVencidas(t: number): void {
    for (const [clave, v] of cuentas) {
      if (v.expiraEn <= t) cuentas.delete(clave);
    }
  }

  function revisar(clave: string): ResultadoLimite {
    const t = ahora();
    const v = cuentas.get(clave);
    if (v === undefined || v.expiraEn <= t) return PERMITIDO;
    if (v.conteo >= maximo) return { permitido: false, reintentarEnMs: v.expiraEn - t };
    return PERMITIDO;
  }

  function contar(clave: string): ResultadoLimite {
    const t = ahora();
    const v = cuentas.get(clave);
    if (v === undefined || v.expiraEn <= t) {
      if (cuentas.size >= MAX_CLAVES) barrerVencidas(t);
      cuentas.set(clave, { conteo: 1, expiraEn: t + ventanaMs });
      return PERMITIDO;
    }
    if (v.conteo >= maximo) {
      return { permitido: false, reintentarEnMs: v.expiraEn - t };
    }
    v.conteo += 1;
    return PERMITIDO;
  }

  function limpiar(clave: string): void {
    cuentas.delete(clave);
  }

  return { revisar, contar, limpiar };
}
