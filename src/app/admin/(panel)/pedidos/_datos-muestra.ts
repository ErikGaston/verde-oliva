import type { zonasEnvio } from '@/lib/db/schema';

// Zona de envío para la UI de tomar pedido. (El ABM de zonas es VO-7.)
export type ZonaMuestra = Pick<typeof zonasEnvio.$inferSelect, 'id' | 'nombre' | 'costoEnvioCentavos'>;

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1).
export const ZONAS_MUESTRA: ZonaMuestra[] = [
  { id: 1, nombre: 'Centro', costoEnvioCentavos: 80_000 },
  { id: 2, nombre: 'Mi Valle Golf', costoEnvioCentavos: 120_000 },
  { id: 3, nombre: 'Villa Allende', costoEnvioCentavos: 150_000 },
  { id: 4, nombre: 'Saldán', costoEnvioCentavos: 180_000 },
];
