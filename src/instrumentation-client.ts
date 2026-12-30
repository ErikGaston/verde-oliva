// Inicialización de Sentry en el navegador (cliente).
// Solo errores: sin performance monitoring ni grabación de sesiones, para no gastar
// la cuota del plan gratuito. Sin DSN (p. ej. en desarrollo) Sentry no se inicializa.
import * as Sentry from '@sentry/nextjs';
import { dataCollection } from '@/lib/sentry-pii';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  // 0 = sin trazas de rendimiento. Solo nos interesan los errores.
  tracesSampleRate: 0,
  // No recolectar datos personales (ver sentry-pii.ts).
  dataCollection,
});
