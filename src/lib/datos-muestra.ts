// Productos de MUESTRA para desarrollar la cara pública antes de tener la base.
// Cuando esté el ABMC + la DB, el menú se traerá de ahí y este archivo se borra.
// Los precios y nombres son de ejemplo, NO los reales del local.

export interface ProductoMenu {
  id: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  precioCentavos: number;
  destacado?: boolean;
}

export const CATEGORIAS = [
  'Lomos',
  'Pizzas',
  'Empanadas',
  'Hamburguesas',
  'Promos',
  'Bebidas',
] as const;

export const PRODUCTOS_MUESTRA: ProductoMenu[] = [
  {
    id: 1,
    nombre: 'Lomo completo',
    descripcion: 'Lomo, jamón, queso, lechuga, tomate, huevo y papas.',
    categoria: 'Lomos',
    precioCentavos: 680000,
    destacado: true,
  },
  {
    id: 2,
    nombre: 'Lomo simple',
    descripcion: 'Lomo, lechuga, tomate y papas.',
    categoria: 'Lomos',
    precioCentavos: 540000,
  },
  {
    id: 3,
    nombre: 'Lomo a caballo',
    descripcion: 'Lomo completo con dos huevos fritos.',
    categoria: 'Lomos',
    precioCentavos: 730000,
  },
  {
    id: 4,
    nombre: 'Muzzarella',
    descripcion: 'Grande, 8 porciones.',
    categoria: 'Pizzas',
    precioCentavos: 890000,
  },
  {
    id: 5,
    nombre: 'Napolitana',
    descripcion: 'Muzzarella, tomate y ajo. Grande, 8 porciones.',
    categoria: 'Pizzas',
    precioCentavos: 980000,
  },
  {
    id: 6,
    nombre: 'Docena de empanadas',
    descripcion: 'Surtido a elección: carne, pollo, jamón y queso.',
    categoria: 'Empanadas',
    precioCentavos: 720000,
    destacado: true,
  },
  {
    id: 7,
    nombre: 'Hamburguesa completa',
    descripcion: 'Doble carne, cheddar, lechuga, tomate y papas.',
    categoria: 'Hamburguesas',
    precioCentavos: 620000,
  },
  {
    id: 8,
    nombre: 'Combo familiar',
    descripcion: '2 lomos completos + pizza muzzarella + bebida 1,5 L.',
    categoria: 'Promos',
    precioCentavos: 1850000,
    destacado: true,
  },
  {
    id: 9,
    nombre: 'Gaseosa 1,5 L',
    descripcion: 'Línea Coca-Cola.',
    categoria: 'Bebidas',
    precioCentavos: 250000,
  },
  {
    id: 10,
    nombre: 'Agua saborizada 500 ml',
    descripcion: 'Pomelo o naranja.',
    categoria: 'Bebidas',
    precioCentavos: 150000,
  },
];
