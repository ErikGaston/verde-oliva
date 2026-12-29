import type { EstadoPedido } from '../pedidos/estado';

// Reporte de ventas (núcleo de VO-12). Lógica pura, montos en centavos. Un pedido
// cancelado NO cuenta para el total ni para la cantidad vendida (ver
// docs/producto/flujos.md: cancelar no descuadra el reporte).

export interface PedidoVenta {
  totalCentavos: number;
  estado: EstadoPedido;
}

function cuenta(p: PedidoVenta): boolean {
  return p.estado !== 'cancelado';
}

/** Total vendido (centavos): suma los pedidos no cancelados. */
export function totalVendido(pedidos: PedidoVenta[]): number {
  return pedidos.filter(cuenta).reduce((acc, p) => acc + p.totalCentavos, 0);
}

/** Cantidad de pedidos que cuentan para la venta (no cancelados). */
export function cantidadVendidos(pedidos: PedidoVenta[]): number {
  return pedidos.filter(cuenta).length;
}

/** Ticket promedio (centavos) de los pedidos no cancelados; 0 si no hay ninguno. */
export function ticketPromedio(pedidos: PedidoVenta[]): number {
  const cantidad = cantidadVendidos(pedidos);
  if (cantidad === 0) return 0;
  return Math.round(totalVendido(pedidos) / cantidad);
}

/** Números del día para el inicio del admin (VO-4). Los cancelados no cuentan. */
export interface ResumenDia {
  pedidos: number;
  envios: number;
  retiran: number;
  vendidoCentavos: number;
  promedioCentavos: number;
}

export function resumenDelDia(
  pedidos: (PedidoVenta & { entregaDomicilio: boolean })[],
): ResumenDia {
  const vendidos = pedidos.filter(cuenta);
  const envios = vendidos.filter((p) => p.entregaDomicilio).length;
  return {
    pedidos: vendidos.length,
    envios,
    retiran: vendidos.length - envios,
    vendidoCentavos: totalVendido(pedidos),
    promedioCentavos: ticketPromedio(pedidos),
  };
}

// ───────────────────────────── Reportes ampliados (VO-28) ─────────────────────────────
// Todos los cortes de plata excluyen cancelados (un cancelado no factura). El único
// que los cuenta es `porcentajeCancelados` (van en el denominador).

export interface LineaVenta {
  nombreProducto: string;
  categoria: string | null; // "rubro"; null = sin rubro
  cantidad: number;
  subtotalCentavos: number;
}

export interface PedidoAnalisis extends PedidoVenta {
  fecha: Date;
  origen: string;
  zonaNombre: string | null; // null = retira (no es envío)
  detalles: LineaVenta[];
}

export interface ProductoVendido {
  nombreProducto: string;
  cantidad: number;
  totalCentavos: number;
}

/** Grupo de un desglose (rubro / origen / zona), ya ordenado de mayor a menor. */
export interface GrupoVenta {
  clave: string;
  totalCentavos: number;
}

export interface PedidosEnHora {
  hora: number; // 0-23, hora local Córdoba
  cantidad: number;
}

/** % de pedidos cancelados sobre el total del rango (0-100, redondeado). 0 si no hay pedidos. */
export function porcentajeCancelados(pedidos: PedidoVenta[]): number {
  if (pedidos.length === 0) return 0;
  const cancelados = pedidos.filter((p) => p.estado === 'cancelado').length;
  return Math.round((cancelados / pedidos.length) * 100);
}

/**
 * Top de productos por cantidad de unidades vendidas (solo no cancelados).
 * Desempata por monto y después por nombre, para que el orden sea estable.
 */
export function topProductos(pedidos: PedidoAnalisis[], limite = 5): ProductoVendido[] {
  const map = new Map<string, ProductoVendido>();
  for (const p of pedidos.filter(cuenta)) {
    for (const l of p.detalles) {
      const acc = map.get(l.nombreProducto) ?? {
        nombreProducto: l.nombreProducto,
        cantidad: 0,
        totalCentavos: 0,
      };
      acc.cantidad += l.cantidad;
      acc.totalCentavos += l.subtotalCentavos;
      map.set(l.nombreProducto, acc);
    }
  }
  return [...map.values()]
    .sort(
      (a, b) =>
        b.cantidad - a.cantidad ||
        b.totalCentavos - a.totalCentavos ||
        a.nombreProducto.localeCompare(b.nombreProducto, 'es'),
    )
    .slice(0, limite);
}

/** Ventas por día ("yyyy-mm-dd", no cancelados), del más viejo al más nuevo. */
export function ventasPorDia(
  pedidos: PedidoAnalisis[],
  dia: (d: Date) => string,
): { dia: string; totalCentavos: number }[] {
  const map = new Map<string, number>();
  for (const p of pedidos.filter(cuenta)) {
    const d = dia(p.fecha);
    map.set(d, (map.get(d) ?? 0) + p.totalCentavos);
  }
  return [...map.entries()]
    .map(([d, totalCentavos]) => ({ dia: d, totalCentavos }))
    .sort((a, b) => a.dia.localeCompare(b.dia));
}

/** Agrupa valores en grupos ordenados de mayor a menor total. */
function agrupar(entradas: Iterable<[string, number]>): GrupoVenta[] {
  const map = new Map<string, number>();
  for (const [clave, monto] of entradas) {
    map.set(clave, (map.get(clave) ?? 0) + monto);
  }
  return [...map.entries()]
    .map(([clave, totalCentavos]) => ({ clave, totalCentavos }))
    .sort((a, b) => b.totalCentavos - a.totalCentavos || a.clave.localeCompare(b.clave, 'es'));
}

/** Ventas por rubro (suma de subtotales de línea por categoría; no cancelados). */
export function ventasPorRubro(pedidos: PedidoAnalisis[]): GrupoVenta[] {
  const entradas: [string, number][] = [];
  for (const p of pedidos.filter(cuenta)) {
    for (const l of p.detalles) {
      entradas.push([l.categoria ?? 'Sin rubro', l.subtotalCentavos]);
    }
  }
  return agrupar(entradas);
}

/** Ventas por origen del pedido (total del pedido por origen; no cancelados). */
export function ventasPorOrigen(pedidos: PedidoAnalisis[]): GrupoVenta[] {
  return agrupar(pedidos.filter(cuenta).map((p) => [p.origen, p.totalCentavos]));
}

/** Ventas por zona de envío (total del pedido; solo envíos no cancelados). */
export function ventasPorZona(pedidos: PedidoAnalisis[]): GrupoVenta[] {
  const entradas: [string, number][] = [];
  for (const p of pedidos.filter(cuenta)) {
    if (p.zonaNombre !== null) entradas.push([p.zonaNombre, p.totalCentavos]);
  }
  return agrupar(entradas);
}

/**
 * Pedidos por hora del día (0-23, zona Córdoba; no cancelados), ordenado por hora.
 * Devuelve solo las horas con al menos un pedido.
 */
export function pedidosPorHora(pedidos: PedidoAnalisis[], hora: (d: Date) => number): PedidosEnHora[] {
  const map = new Map<number, number>();
  for (const p of pedidos.filter(cuenta)) {
    const h = hora(p.fecha);
    map.set(h, (map.get(h) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([h, cantidad]) => ({ hora: h, cantidad }))
    .sort((a, b) => a.hora - b.hora);
}
