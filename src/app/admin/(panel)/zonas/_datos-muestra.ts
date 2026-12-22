import type { zonasEnvio } from '@/lib/db/schema';

// Vista de zona para la UI (subconjunto del schema real).
export type ZonaMuestra = Pick<
  typeof zonasEnvio.$inferSelect,
  'id' | 'nombre' | 'costoEnvioCentavos' | 'activa'
>;

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1).
// Precios tomados del mockup aprobado A9 (admin-zonas.html).
export const ZONAS_MUESTRA: ZonaMuestra[] = [
  { id: 1, nombre: 'Mi Valle Golf', costoEnvioCentavos: 120_000, activa: true },
  { id: 2, nombre: 'Centro', costoEnvioCentavos: 160_000, activa: true },
  { id: 3, nombre: 'Villa Rivera', costoEnvioCentavos: 200_000, activa: true },
];
