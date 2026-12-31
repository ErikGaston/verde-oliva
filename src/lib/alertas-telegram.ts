import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Valida la firma HMAC-SHA256 que Sentry pone en el header `sentry-hook-signature`
 * de los webhooks de una Internal Integration. Sin esto, cualquiera que conozca la
 * URL del endpoint podría disparar alertas falsas al canal de Telegram.
 */
export function firmaSentryValida(
  cuerpoCrudo: string,
  firmaRecibida: string | null,
  secreto: string,
): boolean {
  if (!firmaRecibida) return false;
  const esperada = createHmac('sha256', secreto).update(cuerpoCrudo, 'utf8').digest('hex');
  const a = Buffer.from(esperada);
  const b = Buffer.from(firmaRecibida);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null;
}

function textoOpcional(valor: unknown): string | undefined {
  return typeof valor === 'string' && valor.trim() !== '' ? valor.trim() : undefined;
}

/**
 * Arma el texto de la alerta a partir del cuerpo del webhook de Sentry. Devuelve
 * `null` cuando el evento no es un issue recién creado: así no se avisa por
 * resoluciones, asignaciones ni cada repetición de un error ya conocido, solo por
 * errores nuevos. Texto plano a propósito (sin Markdown/HTML) para que el título
 * del error no pueda romper el formato ni inyectar nada en el mensaje.
 */
export function mensajeDesdeIssueSentry(evento: unknown): string | null {
  if (!esObjeto(evento) || evento.action !== 'created') return null;
  const data = esObjeto(evento.data) ? evento.data : undefined;
  const issue = data && esObjeto(data.issue) ? data.issue : undefined;
  if (!issue) return null;

  const lineas = ['🔴 Verde Oliva — nuevo error', textoOpcional(issue.title) ?? 'Error sin título'];
  const detalle = [textoOpcional(issue.shortId), textoOpcional(issue.culprit)]
    .filter((x): x is string => Boolean(x))
    .join(' · ');
  if (detalle) lineas.push(detalle);
  const url = textoOpcional(issue.web_url);
  if (url) lineas.push(url);
  return lineas.join('\n');
}
