// Unicidad violada = código SQLSTATE 23505. Drizzle envuelve el error de postgres
// en un DrizzleQueryError y deja el código en `.cause`, así que se recorre la
// cadena de causas, no solo el error de arriba.
export function esDuplicado(e: unknown): boolean {
  let actual: unknown = e;
  for (let i = 0; i < 5 && actual; i++) {
    if (
      typeof actual === 'object' &&
      actual !== null &&
      'code' in actual &&
      (actual as { code?: string }).code === '23505'
    ) {
      return true;
    }
    actual = (actual as { cause?: unknown }).cause;
  }
  return false;
}
