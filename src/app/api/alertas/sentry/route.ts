import { firmaSentryValida, mensajeDesdeIssueSentry } from '@/lib/alertas-telegram';

async function enviarTelegram(token: string, chatId: string, texto: string): Promise<void> {
  const controlador = new AbortController();
  const corte = setTimeout(() => controlador.abort(), 10_000);
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: texto, disable_web_page_preview: false }),
      signal: controlador.signal,
    });
    if (!res.ok) console.error(`[alertas/sentry] Telegram respondió ${res.status}`);
  } catch (error) {
    console.error(
      '[alertas/sentry] No se pudo enviar la alerta a Telegram:',
      error instanceof Error ? error.message : error,
    );
  } finally {
    clearTimeout(corte);
  }
}

export async function POST(request: Request): Promise<Response> {
  const secreto = process.env.SENTRY_WEBHOOK_SECRET;
  if (!secreto) {
    console.error('[alertas/sentry] Falta SENTRY_WEBHOOK_SECRET; no se puede validar el webhook');
    return new Response('No configurado', { status: 503 });
  }

  const cuerpoCrudo = await request.text();
  if (!firmaSentryValida(cuerpoCrudo, request.headers.get('sentry-hook-signature'), secreto)) {
    return new Response('Firma inválida', { status: 401 });
  }

  // Por este webhook llegan también otros recursos (comment, error, metric_alert);
  // solo reenviamos los de issue.
  if (request.headers.get('sentry-hook-resource') !== 'issue') {
    return new Response('Ignorado', { status: 200 });
  }

  let evento: unknown;
  try {
    evento = JSON.parse(cuerpoCrudo);
  } catch {
    return new Response('Cuerpo no es JSON', { status: 400 });
  }

  const mensaje = mensajeDesdeIssueSentry(evento);
  if (!mensaje) return new Response('Sin aviso', { status: 200 });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.warn('[alertas/sentry] Falta TELEGRAM_BOT_TOKEN o TELEGRAM_CHAT_ID; no se envía la alerta');
    return new Response('Sin destino', { status: 200 });
  }

  await enviarTelegram(token, chatId, mensaje);
  return new Response('OK', { status: 200 });
}
