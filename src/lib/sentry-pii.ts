import type { ExhaustiveDataCollection } from '@sentry/nextjs';

/**
 * Qué datos NO le mandamos a Sentry. Todo desactivado para no filtrar datos de los
 * clientes del local (nombre, teléfono, dirección) ni la sesión del admin — datos
 * personales, Ley 25.326. El error llega con su mensaje y el stacktrace (archivo,
 * línea, función), pero sin valores de variables locales, cuerpos de request,
 * cookies, headers ni parámetros/resultados de la base.
 *
 * `satisfies ExhaustiveDataCollection` hace fallar el build si una futura versión del
 * SDK agrega una categoría nueva: así se decide sobre ella antes de que se recolecte.
 */
export const dataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  hostName: false,
  stackFrameVariables: false,
  frameContextLines: 5,
} satisfies ExhaustiveDataCollection;
