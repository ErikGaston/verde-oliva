import { and, asc, count, desc, eq, gte, lt } from 'drizzle-orm';
import { db } from '.';
import { detallesPedido, pedidos } from './schema';
import { inicioDiaCordoba, sumarDias } from '@/lib/fechas';
import { resumenDelDia, type PedidoAnalisis, type ResumenDia } from '@/lib/reportes/ventas';
import type { Rango } from '@/lib/reportes/rango';

// Lecturas de pedidos para el inicio del admin (VO-4) y los reportes (VO-12/28).
// Traen solo las columnas que se muestran; las cuentas las hace el dominio puro
// (src/lib/reportes/ventas.ts), que es el que tiene los tests.

// Pedido para el reporte: lo que consumen las funciones de `ventas.ts` más lo que
// muestra la tabla del período. Sin teléfono ni dirección: el reporte no los usa.
export type PedidoReporte = PedidoAnalisis &
  Pick<
    typeof pedidos.$inferSelect,
    'id' | 'origen' | 'clienteNombre' | 'entregaDomicilio' | 'formaPago'
  >;

// Condición "creado dentro de estos días de Córdoba" (las dos puntas inclusive).
function creadoEntre({ desde, hasta }: Rango) {
  return and(
    gte(pedidos.creadoEn, inicioDiaCordoba(desde)),
    lt(pedidos.creadoEn, inicioDiaCordoba(sumarDias(hasta, 1))),
  );
}

/**
 * Pedidos del rango con sus líneas, del más nuevo al más viejo. El rubro de cada
 * línea es el ACTUAL del producto (el pedido no guarda snapshot del rubro); si el
 * producto se borró, queda "sin rubro".
 */
export async function pedidosDelRango(rango: Rango): Promise<PedidoReporte[]> {
  const filas = await db.query.pedidos.findMany({
    where: creadoEntre(rango),
    orderBy: [desc(pedidos.creadoEn), desc(pedidos.id)],
    columns: {
      id: true,
      estado: true,
      origen: true,
      clienteNombre: true,
      entregaDomicilio: true,
      formaPago: true,
      totalCentavos: true,
      creadoEn: true,
    },
    with: {
      zonaEnvio: { columns: { nombre: true } },
      detalles: {
        orderBy: [asc(detallesPedido.id)],
        columns: { nombreProducto: true, cantidad: true, subtotalCentavos: true },
        with: { producto: { columns: {}, with: { rubro: { columns: { nombre: true } } } } },
      },
    },
  });
  return filas.map(({ creadoEn, zonaEnvio, detalles, ...p }) => ({
    ...p,
    fecha: creadoEn,
    zonaNombre: p.entregaDomicilio ? (zonaEnvio?.nombre ?? 'Sin zona') : null,
    detalles: detalles.map(({ producto, ...d }) => ({
      ...d,
      categoria: producto?.rubro?.nombre ?? null,
    })),
  }));
}

/** Números de un día ("yyyy-mm-dd" de Córdoba) para el inicio del admin. */
export async function resumenDe(dia: string): Promise<ResumenDia> {
  const filas = await db
    .select({
      estado: pedidos.estado,
      totalCentavos: pedidos.totalCentavos,
      entregaDomicilio: pedidos.entregaDomicilio,
    })
    .from(pedidos)
    .where(creadoEntre({ desde: dia, hasta: dia }));
  return resumenDelDia(filas);
}

/** Cuántos pedidos están en preparación ahora, sin importar de qué día son. */
export async function contarEnPreparacion(): Promise<number> {
  const [fila] = await db
    .select({ cantidad: count() })
    .from(pedidos)
    .where(eq(pedidos.estado, 'en_preparacion'));
  return fila.cantidad;
}

export type PedidoResumen = Pick<
  typeof pedidos.$inferSelect,
  'id' | 'clienteNombre' | 'entregaDomicilio' | 'totalCentavos' | 'estado'
>;

/** Los últimos pedidos cargados, para el inicio del admin. */
export async function ultimosPedidos(limite = 5): Promise<PedidoResumen[]> {
  return db
    .select({
      id: pedidos.id,
      clienteNombre: pedidos.clienteNombre,
      entregaDomicilio: pedidos.entregaDomicilio,
      totalCentavos: pedidos.totalCentavos,
      estado: pedidos.estado,
    })
    .from(pedidos)
    .orderBy(desc(pedidos.creadoEn), desc(pedidos.id))
    .limit(limite);
}
