// Inicialización de Sentry en el servidor (Server Components, Route Handlers,
// Server Actions). Solo errores, sin performance. Sin DSN no se inicializa.
import * as Sentry from '@sentry/nextjs';
import { dataCollection } from '@/lib/sentry-pii';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0,
  // No recolectar datos personales (ver sentry-pii.ts).
  dataCollection,
});
