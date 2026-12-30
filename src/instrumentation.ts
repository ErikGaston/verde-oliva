// Punto de entrada de instrumentación de Next.js. Carga la config de Sentry del
// servidor (solo runtime Node; la app corre en Node, incluido proxy.ts de Next 16)
// y expone el handler de errores de request.
import * as Sentry from '@sentry/nextjs';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
}

// Captura errores de Server Components, Route Handlers y Server Actions.
export const onRequestError = Sentry.captureRequestError;
