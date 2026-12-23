import type { PedidoAnalisis } from '@/lib/reportes/ventas';

// Vista de pedido para el reporte (subconjunto de lo que trae la base). Extiende
// `PedidoAnalisis` (lo que consumen las funciones de `ventas.ts`) con lo que la
// tabla del período muestra (id, cliente, entrega).
export type PedidoReporteMuestra = PedidoAnalisis & {
  id: number;
  clienteNombre: string | null; // null = pedido de mostrador
  entregaDomicilio: boolean;
};

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1). Los
// instantes llevan offset -03:00 (Córdoba) para que el día/hora local sean los
// correctos. La `categoria` por línea es el "rubro"; en la base saldrá del join
// con `productos` (o de un snapshot si se quiere congelar histórico).
export const PEDIDOS_MUESTRA: PedidoReporteMuestra[] = [
  {
    id: 1042, fecha: new Date('2026-12-18T20:30:00-03:00'), clienteNombre: 'Carla Medina',
    entregaDomicilio: true, origen: 'whatsapp', zonaNombre: 'Centro', totalCentavos: 2_470_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Lomo completo', categoria: 'Lomos', cantidad: 2, subtotalCentavos: 1_200_000 },
      { nombreProducto: 'Pizza napolitana', categoria: 'Pizzas', cantidad: 1, subtotalCentavos: 800_000 },
      { nombreProducto: 'Gaseosa 1.5 L', categoria: 'Bebidas', cantidad: 1, subtotalCentavos: 100_000 },
    ],
  },
  {
    id: 1041, fecha: new Date('2026-12-18T20:10:00-03:00'), clienteNombre: null,
    entregaDomicilio: false, origen: 'mostrador', zonaNombre: null, totalCentavos: 980_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Hamburguesa doble', categoria: 'Hamburguesas', cantidad: 1, subtotalCentavos: 690_000 },
      { nombreProducto: 'Empanada de carne', categoria: 'Empanadas', cantidad: 1, subtotalCentavos: 155_000 },
      { nombreProducto: 'Gaseosa 1.5 L', categoria: 'Bebidas', cantidad: 1, subtotalCentavos: 100_000 },
    ],
  },
  {
    id: 1040, fecha: new Date('2026-12-18T19:50:00-03:00'), clienteNombre: 'Diego Ramírez',
    entregaDomicilio: true, origen: 'whatsapp', zonaNombre: 'Nueva Córdoba', totalCentavos: 1_560_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Lomo completo', categoria: 'Lomos', cantidad: 2, subtotalCentavos: 1_200_000 },
      { nombreProducto: 'Gaseosa 1.5 L', categoria: 'Bebidas', cantidad: 2, subtotalCentavos: 200_000 },
    ],
  },
  {
    id: 1039, fecha: new Date('2026-12-17T21:05:00-03:00'), clienteNombre: 'Sofía Paz',
    entregaDomicilio: false, origen: 'telefono', zonaNombre: null, totalCentavos: 620_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Empanada de carne', categoria: 'Empanadas', cantidad: 4, subtotalCentavos: 620_000 },
    ],
  },
  {
    id: 1038, fecha: new Date('2026-12-17T20:40:00-03:00'), clienteNombre: 'Luciano Gómez',
    entregaDomicilio: true, origen: 'whatsapp', zonaNombre: 'Centro', totalCentavos: 1_890_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Pizza napolitana', categoria: 'Pizzas', cantidad: 2, subtotalCentavos: 1_600_000 },
      { nombreProducto: 'Gaseosa 1.5 L', categoria: 'Bebidas', cantidad: 2, subtotalCentavos: 200_000 },
    ],
  },
  {
    id: 1037, fecha: new Date('2026-12-15T21:20:00-03:00'), clienteNombre: null,
    entregaDomicilio: false, origen: 'mostrador', zonaNombre: null, totalCentavos: 1_130_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Lomo completo', categoria: 'Lomos', cantidad: 1, subtotalCentavos: 600_000 },
      { nombreProducto: 'Empanada de carne', categoria: 'Empanadas', cantidad: 3, subtotalCentavos: 465_000 },
    ],
  },
  {
    id: 1036, fecha: new Date('2026-12-14T20:15:00-03:00'), clienteNombre: 'Ana Torres',
    entregaDomicilio: true, origen: 'telefono', zonaNombre: 'Alberdi', totalCentavos: 2_100_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Pizza napolitana', categoria: 'Pizzas', cantidad: 1, subtotalCentavos: 800_000 },
      { nombreProducto: 'Lomo completo', categoria: 'Lomos', cantidad: 1, subtotalCentavos: 600_000 },
      { nombreProducto: 'Hamburguesa doble', categoria: 'Hamburguesas', cantidad: 1, subtotalCentavos: 690_000 },
    ],
  },
  {
    id: 1035, fecha: new Date('2026-12-14T19:30:00-03:00'), clienteNombre: 'Pedro Díaz',
    entregaDomicilio: true, origen: 'whatsapp', zonaNombre: 'Centro', totalCentavos: 1_450_000, estado: 'cancelado',
    detalles: [
      { nombreProducto: 'Lomo completo', categoria: 'Lomos', cantidad: 2, subtotalCentavos: 1_200_000 },
      { nombreProducto: 'Gaseosa 1.5 L', categoria: 'Bebidas', cantidad: 2, subtotalCentavos: 200_000 },
    ],
  },
  {
    id: 1034, fecha: new Date('2026-12-11T20:00:00-03:00'), clienteNombre: null,
    entregaDomicilio: false, origen: 'mostrador', zonaNombre: null, totalCentavos: 870_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Hamburguesa doble', categoria: 'Hamburguesas', cantidad: 1, subtotalCentavos: 690_000 },
      { nombreProducto: 'Empanada de carne', categoria: 'Empanadas', cantidad: 1, subtotalCentavos: 155_000 },
    ],
  },
  {
    id: 1033, fecha: new Date('2026-12-07T21:10:00-03:00'), clienteNombre: 'Valentina Ruiz',
    entregaDomicilio: true, origen: 'whatsapp', zonaNombre: 'Nueva Córdoba', totalCentavos: 1_750_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Lomo completo', categoria: 'Lomos', cantidad: 1, subtotalCentavos: 600_000 },
      { nombreProducto: 'Pizza napolitana', categoria: 'Pizzas', cantidad: 1, subtotalCentavos: 800_000 },
      { nombreProducto: 'Gaseosa 1.5 L', categoria: 'Bebidas', cantidad: 2, subtotalCentavos: 200_000 },
    ],
  },
  {
    id: 1032, fecha: new Date('2026-12-04T20:25:00-03:00'), clienteNombre: 'Martín Soler',
    entregaDomicilio: true, origen: 'whatsapp', zonaNombre: 'Güemes', totalCentavos: 1_320_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Pizza napolitana', categoria: 'Pizzas', cantidad: 1, subtotalCentavos: 800_000 },
      { nombreProducto: 'Empanada de carne', categoria: 'Empanadas', cantidad: 3, subtotalCentavos: 465_000 },
    ],
  },
  {
    id: 1031, fecha: new Date('2026-12-01T20:05:00-03:00'), clienteNombre: null,
    entregaDomicilio: false, origen: 'mostrador', zonaNombre: null, totalCentavos: 990_000, estado: 'entregado',
    detalles: [
      { nombreProducto: 'Hamburguesa doble', categoria: 'Hamburguesas', cantidad: 1, subtotalCentavos: 690_000 },
      { nombreProducto: 'Empanada de carne', categoria: 'Empanadas', cantidad: 1, subtotalCentavos: 155_000 },
      { nombreProducto: 'Gaseosa 1.5 L', categoria: 'Bebidas', cantidad: 1, subtotalCentavos: 100_000 },
    ],
  },
];
