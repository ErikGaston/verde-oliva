import type { productos } from '@/lib/db/schema';
import type { Rubro } from '@/lib/rubros/rubros';

// Vista de producto para la UI (subconjunto del schema real: sin timestamps).
export type ProductoMuestra = Pick<
  typeof productos.$inferSelect,
  'id' | 'nombre' | 'descripcion' | 'rubroId' | 'posicion' | 'precioCentavos' | 'disponible'
>;

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1 + VO-5 conectado).
// Rubros como entidad propia (VO-21): ordenables (`posicion`) y con `activo`.
// "Menús" va inactivo a propósito, para ver cómo se comporta un rubro oculto.
export const RUBROS_MUESTRA: Rubro[] = [
  { id: 1, nombre: 'Lomos', posicion: 1, activo: true },
  { id: 2, nombre: 'Pizzas', posicion: 2, activo: true },
  { id: 3, nombre: 'Empanadas', posicion: 3, activo: true },
  { id: 4, nombre: 'Hamburguesas', posicion: 4, activo: true },
  { id: 5, nombre: 'Promos', posicion: 5, activo: true },
  { id: 6, nombre: 'Menús', posicion: 6, activo: false },
  { id: 7, nombre: 'Bebidas', posicion: 7, activo: true },
];

export const PRODUCTOS_MUESTRA: ProductoMuestra[] = [
  { id: 1, nombre: 'Lomo completo', descripcion: 'Lomo, jamón, queso, lechuga, tomate, huevo y papas.', rubroId: 1, posicion: 1, precioCentavos: 680_000, disponible: true },
  { id: 2, nombre: 'Lomo simple', descripcion: 'Lomo, lechuga, tomate y papas.', rubroId: 1, posicion: 2, precioCentavos: 540_000, disponible: true },
  { id: 7, nombre: 'Lomo árabe', descripcion: 'Lomo en pan árabe con salsa de la casa.', rubroId: 1, posicion: 3, precioCentavos: 620_000, disponible: true },
  { id: 3, nombre: 'Muzzarella grande', descripcion: 'Salsa, muzzarella y aceitunas.', rubroId: 2, posicion: 1, precioCentavos: 890_000, disponible: true },
  { id: 4, nombre: 'Empanada de carne', descripcion: 'Carne cortada a cuchillo.', rubroId: 3, posicion: 1, precioCentavos: 130_000, disponible: false },
  { id: 5, nombre: 'Hamburguesa doble', descripcion: 'Doble carne, cheddar y salsa de la casa.', rubroId: 4, posicion: 1, precioCentavos: 690_000, disponible: true },
  { id: 6, nombre: 'Gaseosa 1.5 L', descripcion: null, rubroId: 7, posicion: 1, precioCentavos: 220_000, disponible: true },
];

export function productoMuestraPorId(id: number): ProductoMuestra | undefined {
  return PRODUCTOS_MUESTRA.find((p) => p.id === id);
}

const RUBROS_POR_ID = new Map(RUBROS_MUESTRA.map((r) => [r.id, r]));

export function rubroMuestraPorId(id: number | null): Rubro | undefined {
  return id === null ? undefined : RUBROS_POR_ID.get(id);
}

// Nombre del rubro de un producto para mostrar en listados ('Sin rubro' si no tiene).
export function nombreRubro(rubroId: number | null): string {
  return rubroMuestraPorId(rubroId)?.nombre ?? 'Sin rubro';
}
