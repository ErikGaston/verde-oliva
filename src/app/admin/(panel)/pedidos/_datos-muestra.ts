import type { detallesPedido, pedidos, zonasEnvio } from '@/lib/db/schema';
import { formatearFechaHoraCordoba } from '@/lib/fechas';

// Zona de envío para la UI de tomar pedido. (El ABM de zonas es VO-7.)
export type ZonaMuestra = Pick<typeof zonasEnvio.$inferSelect, 'id' | 'nombre' | 'costoEnvioCentavos'>;

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1).
export const ZONAS_MUESTRA: ZonaMuestra[] = [
  { id: 1, nombre: 'Centro', costoEnvioCentavos: 80_000 },
  { id: 2, nombre: 'Mi Valle Golf', costoEnvioCentavos: 120_000 },
  { id: 3, nombre: 'Villa Allende', costoEnvioCentavos: 150_000 },
  { id: 4, nombre: 'Saldán', costoEnvioCentavos: 180_000 },
];

export function zonaMuestraPorId(id: number | null): ZonaMuestra | undefined {
  if (id === null) return undefined;
  return ZONAS_MUESTRA.find((z) => z.id === id);
}

// Una línea del pedido: snapshot de nombre y precio al momento de tomarlo (los
// tipos salen del schema real para que al enganchar VO-1 ya coincidan).
// Snapshot de un adicional tildado en una línea (VO-27). En la base real sale de
// la tabla `detalle_adicionales`; `adicionalId` puede ser null si el adicional se
// borró después de tomar el pedido (nombre y precio quedan congelados).
export type AdicionalDetalleMuestra = {
  adicionalId: number | null;
  nombre: string;
  precioCentavos: number;
};

export type DetalleMuestra = Pick<
  typeof detallesPedido.$inferSelect,
  'nombreProducto' | 'cantidad' | 'precioUnitarioCentavos' | 'subtotalCentavos'
> & {
  // Adicionales de la línea (VO-27). Opcional: la mayoría de las líneas no tiene.
  adicionales?: AdicionalDetalleMuestra[];
};

// Un pedido con sus líneas. `estado` y `origen` toman la unión del enum real.
export type PedidoMuestra = Pick<
  typeof pedidos.$inferSelect,
  | 'id'
  | 'estado'
  | 'origen'
  | 'clienteNombre'
  | 'clienteTelefono'
  | 'entregaDomicilio'
  | 'direccion'
  | 'zonaEnvioId'
  | 'formaPago'
  | 'pagaConCentavos'
  | 'descuentoCentavos'
  | 'recargoCentavos'
  | 'totalCentavos'
  | 'notas'
  | 'listoEn'
  | 'enCaminoEn'
  | 'entregadoEn'
  | 'canceladoEn'
  | 'creadoEn'
> & {
  detalles: DetalleMuestra[];
  // Nombres para mostrar (en la base real salen del join con usuarios, VO-1).
  responsable: string | null;
  canceladoPorNombre: string | null;
};

// Fecha fija de muestra (jueves 2026-12-22). Se reemplaza por los pedidos reales
// en VO-9 sobre la base migrada (VO-1).
function hoyA(hora: string): Date {
  return new Date(`2026-12-22T${hora}:00-03:00`);
}

// ⚠️ DATOS DE MUESTRA — cada total = suma de líneas + envío de su zona.
export const PEDIDOS_MUESTRA: PedidoMuestra[] = [
  {
    id: 1042,
    estado: 'en_preparacion',
    origen: 'whatsapp',
    clienteNombre: 'Carla Medina',
    clienteTelefono: '351 382 3066',
    entregaDomicilio: true,
    direccion: 'Los Álamos 452, dpto 3',
    zonaEnvioId: 2,
    totalCentavos: 2_570_000,
    notas: 'Una pizza sin aceitunas.',
    formaPago: 'efectivo',
    pagaConCentavos: 3_000_000,
    descuentoCentavos: 0,
    recargoCentavos: 0,
    responsable: 'Gabi',
    canceladoPorNombre: null,
    listoEn: null,
    enCaminoEn: null,
    entregadoEn: null,
    canceladoEn: null,
    creadoEn: hoyA('21:04'),
    detalles: [
      // 2 × (lomo 7.300 + cheddar 500) = 15.600 (VO-27).
      {
        nombreProducto: 'Lomo a caballo',
        cantidad: 2,
        precioUnitarioCentavos: 730_000,
        subtotalCentavos: 1_560_000,
        adicionales: [{ adicionalId: 1, nombre: 'Cheddar', precioCentavos: 50_000 }],
      },
      { nombreProducto: 'Muzzarella grande', cantidad: 1, precioUnitarioCentavos: 890_000, subtotalCentavos: 890_000 },
    ],
  },
  {
    id: 1041,
    estado: 'entregado',
    origen: 'mostrador',
    clienteNombre: null,
    clienteTelefono: null,
    entregaDomicilio: false,
    direccion: null,
    zonaEnvioId: null,
    totalCentavos: 980_000,
    notas: null,
    formaPago: 'efectivo',
    pagaConCentavos: 1_000_000,
    descuentoCentavos: 0,
    recargoCentavos: 0,
    responsable: 'Lucía',
    canceladoPorNombre: null,
    listoEn: hoyA('21:05'),
    enCaminoEn: null,
    entregadoEn: hoyA('21:12'),
    canceladoEn: null,
    creadoEn: hoyA('20:58'),
    detalles: [
      { nombreProducto: 'Hamburguesa doble', cantidad: 1, precioUnitarioCentavos: 690_000, subtotalCentavos: 690_000 },
      { nombreProducto: 'Papas fritas', cantidad: 1, precioUnitarioCentavos: 290_000, subtotalCentavos: 290_000 },
    ],
  },
  {
    id: 1040,
    estado: 'en_camino',
    origen: 'whatsapp',
    clienteNombre: 'Diego Ramírez',
    clienteTelefono: '351 555 1212',
    entregaDomicilio: true,
    direccion: 'Bv. Los Granados 1180',
    zonaEnvioId: 1,
    totalCentavos: 1_460_000,
    notas: null,
    formaPago: 'transferencia',
    pagaConCentavos: null,
    descuentoCentavos: 100_000,
    recargoCentavos: 0,
    responsable: 'Diego',
    canceladoPorNombre: null,
    listoEn: hoyA('20:58'),
    enCaminoEn: hoyA('21:10'),
    entregadoEn: null,
    canceladoEn: null,
    creadoEn: hoyA('20:49'),
    detalles: [
      { nombreProducto: 'Pizza napolitana', cantidad: 1, precioUnitarioCentavos: 800_000, subtotalCentavos: 800_000 },
      { nombreProducto: 'Lomo completo', cantidad: 1, precioUnitarioCentavos: 680_000, subtotalCentavos: 680_000 },
    ],
  },
  {
    id: 1039,
    estado: 'cancelado',
    origen: 'telefono',
    clienteNombre: 'Sofía Paz',
    clienteTelefono: null,
    entregaDomicilio: false,
    direccion: null,
    zonaEnvioId: null,
    totalCentavos: 620_000,
    notas: null,
    formaPago: 'tarjeta',
    pagaConCentavos: null,
    descuentoCentavos: 0,
    recargoCentavos: 0,
    responsable: 'Gabi',
    canceladoPorNombre: 'Gabi',
    listoEn: null,
    enCaminoEn: null,
    entregadoEn: null,
    canceladoEn: hoyA('20:45'),
    creadoEn: hoyA('20:40'),
    detalles: [
      { nombreProducto: 'Empanada de carne', cantidad: 4, precioUnitarioCentavos: 155_000, subtotalCentavos: 620_000 },
    ],
  },
  {
    id: 1038,
    estado: 'entregado',
    origen: 'whatsapp',
    clienteNombre: 'Martín Sosa',
    clienteTelefono: '351 444 8080',
    entregaDomicilio: true,
    direccion: 'Los Cedros 234',
    zonaEnvioId: 2,
    totalCentavos: 1_700_000,
    notas: null,
    formaPago: 'transferencia',
    pagaConCentavos: null,
    descuentoCentavos: 0,
    recargoCentavos: 0,
    responsable: 'Gabi',
    canceladoPorNombre: null,
    listoEn: hoyA('20:40'),
    enCaminoEn: hoyA('20:48'),
    entregadoEn: hoyA('20:58'),
    canceladoEn: null,
    creadoEn: hoyA('20:31'),
    detalles: [
      { nombreProducto: 'Muzzarella grande', cantidad: 1, precioUnitarioCentavos: 890_000, subtotalCentavos: 890_000 },
      { nombreProducto: 'Hamburguesa doble', cantidad: 1, precioUnitarioCentavos: 690_000, subtotalCentavos: 690_000 },
    ],
  },
  {
    id: 1037,
    estado: 'entregado',
    origen: 'mostrador',
    clienteNombre: 'Lucía Fernández',
    clienteTelefono: null,
    entregaDomicilio: false,
    direccion: null,
    zonaEnvioId: null,
    totalCentavos: 1_110_000,
    notas: null,
    formaPago: 'efectivo',
    pagaConCentavos: null,
    descuentoCentavos: 0,
    recargoCentavos: 0,
    responsable: 'Lucía',
    canceladoPorNombre: null,
    listoEn: hoyA('20:28'),
    enCaminoEn: null,
    entregadoEn: hoyA('20:33'),
    canceladoEn: null,
    creadoEn: hoyA('20:22'),
    detalles: [
      { nombreProducto: 'Muzzarella grande', cantidad: 1, precioUnitarioCentavos: 890_000, subtotalCentavos: 890_000 },
      { nombreProducto: 'Gaseosa 1.5 L', cantidad: 1, precioUnitarioCentavos: 220_000, subtotalCentavos: 220_000 },
    ],
  },
];

export function pedidoMuestraPorId(id: number): PedidoMuestra | undefined {
  return PEDIDOS_MUESTRA.find((p) => p.id === id);
}

/** Suma de las líneas (sin envío). */
export function subtotalPedido(p: PedidoMuestra): number {
  return p.detalles.reduce((acc, d) => acc + d.subtotalCentavos, 0);
}

/**
 * Costo de envío del pedido. El total ya incluye el ajuste (VO-24), así que se
 * despeja: envío = total − subtotal + descuento − recargo.
 */
export function envioPedido(p: PedidoMuestra): number {
  return p.totalCentavos - subtotalPedido(p) + p.descuentoCentavos - p.recargoCentavos;
}

/** Solo la hora "HH:mm" en zona Córdoba, reutilizando el formateador central. */
export function horaCorta(d: Date): string {
  return formatearFechaHoraCordoba(d).split(' ')[1] ?? '';
}
