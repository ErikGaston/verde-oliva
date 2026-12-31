// Detrás del proxy de Railway, la IP real del cliente no es la del socket sino la
// que el proxy deja en `x-forwarded-for` (lista "cliente, proxy1, proxy2, ..."):
// tomamos la primera. Si no está, probamos `x-real-ip`, y si tampoco, un balde
// único 'desconocida' (igual limita, aunque agrupe todo lo sin-IP junto).
//
// Nota: estos headers se pueden falsificar si NO hay un proxy de confianza
// adelante; en Railway el proxy los reescribe, así que acá son confiables.
export function ipDeCliente(headers: Headers): string {
  const reenviada = headers.get('x-forwarded-for');
  if (reenviada) {
    const primera = reenviada.split(',')[0]?.trim();
    if (primera) return primera;
  }
  const real = headers.get('x-real-ip')?.trim();
  if (real) return real;
  return 'desconocida';
}
