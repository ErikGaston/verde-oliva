import type { EstadoPedido } from '@/lib/pedidos/estado';

// Vista de pedido para el reporte (subconjunto de lo que trae la base).
export type PedidoReporteMuestra = {
  id: number;
  fecha: Date;
  clienteNombre: string | null; // null = pedido de mostrador
  entregaDomicilio: boolean;
  totalCentavos: number;
  estado: EstadoPedido;
};

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1). Los
// instantes llevan offset -03:00 (Córdoba) para que el día local sea el correcto.
export const PEDIDOS_MUESTRA: PedidoReporteMuestra[] = [
  { id: 1042, fecha: new Date('2026-12-18T20:30:00-03:00'), clienteNombre: 'Carla Medina', entregaDomicilio: true, totalCentavos: 2_470_000, estado: 'entregado' },
  { id: 1041, fecha: new Date('2026-12-18T20:10:00-03:00'), clienteNombre: null, entregaDomicilio: false, totalCentavos: 980_000, estado: 'entregado' },
  { id: 1040, fecha: new Date('2026-12-18T19:50:00-03:00'), clienteNombre: 'Diego Ramírez', entregaDomicilio: true, totalCentavos: 1_560_000, estado: 'entregado' },
  { id: 1039, fecha: new Date('2026-12-17T21:05:00-03:00'), clienteNombre: 'Sofía Paz', entregaDomicilio: false, totalCentavos: 620_000, estado: 'entregado' },
  { id: 1038, fecha: new Date('2026-12-17T20:40:00-03:00'), clienteNombre: 'Luciano Gómez', entregaDomicilio: true, totalCentavos: 1_890_000, estado: 'entregado' },
  { id: 1037, fecha: new Date('2026-12-15T21:20:00-03:00'), clienteNombre: null, entregaDomicilio: false, totalCentavos: 1_130_000, estado: 'entregado' },
  { id: 1036, fecha: new Date('2026-12-14T20:15:00-03:00'), clienteNombre: 'Ana Torres', entregaDomicilio: true, totalCentavos: 2_100_000, estado: 'entregado' },
  { id: 1035, fecha: new Date('2026-12-14T19:30:00-03:00'), clienteNombre: 'Pedro Díaz', entregaDomicilio: true, totalCentavos: 1_450_000, estado: 'cancelado' },
  { id: 1034, fecha: new Date('2026-12-11T20:00:00-03:00'), clienteNombre: null, entregaDomicilio: false, totalCentavos: 870_000, estado: 'entregado' },
  { id: 1033, fecha: new Date('2026-12-07T21:10:00-03:00'), clienteNombre: 'Valentina Ruiz', entregaDomicilio: true, totalCentavos: 1_750_000, estado: 'entregado' },
  { id: 1032, fecha: new Date('2026-12-04T20:25:00-03:00'), clienteNombre: 'Martín Soler', entregaDomicilio: true, totalCentavos: 1_320_000, estado: 'entregado' },
  { id: 1031, fecha: new Date('2026-12-01T20:05:00-03:00'), clienteNombre: null, entregaDomicilio: false, totalCentavos: 990_000, estado: 'entregado' },
];
