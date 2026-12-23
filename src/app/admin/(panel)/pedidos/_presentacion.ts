import type { pedidos } from '@/lib/db/schema';
import type { EstadoPedido } from '@/lib/pedidos/estado';

type OrigenPedido = typeof pedidos.$inferSelect['origen'];

export const ESTADO_LABEL: Record<EstadoPedido, string> = {
  en_preparacion: 'En prep.',
  listo: 'Listo',
  en_camino: 'En camino',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

// Nombre largo para el encabezado del detalle.
export const ESTADO_LABEL_LARGO: Record<EstadoPedido, string> = {
  en_preparacion: 'En preparación',
  listo: 'Listo',
  en_camino: 'En camino',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

// Clases del badge por estado (tokens de diseño, sin hex sueltos).
export const ESTADO_BADGE: Record<EstadoPedido, string> = {
  en_preparacion: 'bg-amber/10 text-amber',
  listo: 'bg-olive-200 text-olive-900',
  en_camino: 'bg-olive-500/15 text-olive-700',
  entregado: 'bg-olive-100 text-olive-700',
  cancelado: 'bg-terra/10 text-terra',
};

export const ORIGEN_LABEL: Record<OrigenPedido, string> = {
  mostrador: 'Mostrador',
  telefono: 'Teléfono',
  whatsapp: 'WhatsApp',
};

type FormaPagoPedido = typeof pedidos.$inferSelect['formaPago'];

export const FORMA_PAGO_LABEL: Record<FormaPagoPedido, string> = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
  tarjeta: 'Tarjeta',
};
