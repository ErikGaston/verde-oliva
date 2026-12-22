import type { productos } from '@/lib/db/schema';

// Vista de producto para la UI (subconjunto del schema real: sin timestamps).
export type ProductoMuestra = Pick<
  typeof productos.$inferSelect,
  'id' | 'nombre' | 'descripcion' | 'categoria' | 'precioCentavos' | 'disponible'
>;

// Rubros de muestra (el "rubro" es el campo `categoria` del schema; rubros como
// entidad propia es VO-21).
export const RUBROS_MUESTRA = [
  'Lomos',
  'Pizzas',
  'Empanadas',
  'Hamburguesas',
  'Promos',
  'Menús',
  'Bebidas',
] as const;

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1 + VO-5 conectado).
export const PRODUCTOS_MUESTRA: ProductoMuestra[] = [
  { id: 1, nombre: 'Lomo completo', descripcion: 'Lomo, jamón, queso, lechuga, tomate, huevo y papas.', categoria: 'Lomos', precioCentavos: 680_000, disponible: true },
  { id: 2, nombre: 'Lomo simple', descripcion: 'Lomo, lechuga, tomate y papas.', categoria: 'Lomos', precioCentavos: 540_000, disponible: true },
  { id: 3, nombre: 'Muzzarella grande', descripcion: 'Salsa, muzzarella y aceitunas.', categoria: 'Pizzas', precioCentavos: 890_000, disponible: true },
  { id: 4, nombre: 'Empanada de carne', descripcion: 'Carne cortada a cuchillo.', categoria: 'Empanadas', precioCentavos: 130_000, disponible: false },
  { id: 5, nombre: 'Hamburguesa doble', descripcion: 'Doble carne, cheddar y salsa de la casa.', categoria: 'Hamburguesas', precioCentavos: 690_000, disponible: true },
  { id: 6, nombre: 'Gaseosa 1.5 L', descripcion: null, categoria: 'Bebidas', precioCentavos: 220_000, disponible: true },
];

export function productoMuestraPorId(id: number): ProductoMuestra | undefined {
  return PRODUCTOS_MUESTRA.find((p) => p.id === id);
}
