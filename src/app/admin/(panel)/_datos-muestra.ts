import { estadoPedido } from '@/lib/db/schema';

// Tipo del estado tomado del schema real (code wins), para que al enganchar la
// base en VO-9 estos tipos ya coincidan.
export type EstadoPedido = (typeof estadoPedido.enumValues)[number];

export type PedidoResumen = {
  id: number;
  cliente: string;
  envio: boolean; // true = a domicilio, false = retira
  totalCentavos: number;
  estado: EstadoPedido;
};

export type StatsDia = {
  pedidosHoy: number;
  enviados: number;
  retiran: number;
  vendidoCentavos: number;
  promedioCentavos: number;
  enPreparacion: number;
};

// ⚠️ DATOS DE MUESTRA — provisorios. Se reemplazan por la capa de datos real
// (Drizzle) al construir VO-9 (pedidos) sobre una base ya migrada (VO-1).
export const STATS_MUESTRA: StatsDia = {
  pedidosHoy: 18,
  enviados: 12,
  retiran: 6,
  vendidoCentavos: 18_430_000,
  promedioCentavos: 1_024_000,
  enPreparacion: 3,
};

export const ULTIMOS_PEDIDOS_MUESTRA: PedidoResumen[] = [
  { id: 1042, cliente: 'Carla M.', envio: true, totalCentavos: 2_470_000, estado: 'en_preparacion' },
  { id: 1041, cliente: 'Mostrador', envio: false, totalCentavos: 980_000, estado: 'entregado' },
  { id: 1040, cliente: 'Diego R.', envio: true, totalCentavos: 1_560_000, estado: 'entregado' },
];
