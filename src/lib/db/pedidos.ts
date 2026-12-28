import { asc, desc, eq } from 'drizzle-orm';
import { db } from '.';
import { detalleAdicionales, detallesPedido, pedidos, zonasEnvio } from './schema';
import { armarPedido } from '@/lib/pedidos/armado';
import type { PedidoInput } from '@/lib/validaciones/pedido';

// Capa de acceso a `pedidos` (+ `detalles_pedido` y `detalle_adicionales`). Las
// rutas y acciones pasan por acá, no arman queries sueltas (regla de la skill
// `datos-drizzle`). Mismo patrón que `productos.ts`.

// Vista de un pedido con sus líneas para el admin. Espeja `PedidoMuestra` (ambos
// salen del mismo `$inferSelect`): al asignar el resultado a un prop tipado
// `PedidoMuestra` en los pages, tsc verifica que no se desalineen.
export type AdicionalDetalleDb = {
  adicionalId: number | null;
  nombre: string;
  precioCentavos: number;
};

export type DetalleDb = Pick<
  typeof detallesPedido.$inferSelect,
  'nombreProducto' | 'cantidad' | 'precioUnitarioCentavos' | 'subtotalCentavos'
> & { adicionales: AdicionalDetalleDb[] };

export type PedidoConDetalles = Pick<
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
  detalles: DetalleDb[];
  // Nombres del responsable y de quien canceló (join con `usuarios`): los llena
  // VO-25, que persiste `usuario_id`/`cancelado_por`. Hasta entonces, null.
  responsable: string | null;
  canceladoPorNombre: string | null;
};

// Fila que devuelve la relational query: el pedido completo + sus detalles, cada
// uno con sus adicionales. El resultado real es un superconjunto (trae todas las
// columnas), así que es asignable a este tipo.
type FilaConDetalles = typeof pedidos.$inferSelect & {
  detalles: (Pick<
    typeof detallesPedido.$inferSelect,
    'nombreProducto' | 'cantidad' | 'precioUnitarioCentavos' | 'subtotalCentavos'
  > & {
    adicionales: Pick<
      typeof detalleAdicionales.$inferSelect,
      'adicionalId' | 'nombre' | 'precioCentavos'
    >[];
  })[];
};

function aPedidoConDetalles(fila: FilaConDetalles): PedidoConDetalles {
  return {
    id: fila.id,
    estado: fila.estado,
    origen: fila.origen,
    clienteNombre: fila.clienteNombre,
    clienteTelefono: fila.clienteTelefono,
    entregaDomicilio: fila.entregaDomicilio,
    direccion: fila.direccion,
    zonaEnvioId: fila.zonaEnvioId,
    formaPago: fila.formaPago,
    pagaConCentavos: fila.pagaConCentavos,
    descuentoCentavos: fila.descuentoCentavos,
    recargoCentavos: fila.recargoCentavos,
    totalCentavos: fila.totalCentavos,
    notas: fila.notas,
    listoEn: fila.listoEn,
    enCaminoEn: fila.enCaminoEn,
    entregadoEn: fila.entregadoEn,
    canceladoEn: fila.canceladoEn,
    creadoEn: fila.creadoEn,
    detalles: fila.detalles.map((d) => ({
      nombreProducto: d.nombreProducto,
      cantidad: d.cantidad,
      precioUnitarioCentavos: d.precioUnitarioCentavos,
      subtotalCentavos: d.subtotalCentavos,
      adicionales: d.adicionales.map((a) => ({
        adicionalId: a.adicionalId,
        nombre: a.nombre,
        precioCentavos: a.precioCentavos,
      })),
    })),
    responsable: null,
    canceladoPorNombre: null,
  };
}

// Lista de pedidos (más nuevos primero), con líneas y adicionales. Es la cola del
// admin (VO-9).
export async function listarPedidos(): Promise<PedidoConDetalles[]> {
  const filas = await db.query.pedidos.findMany({
    with: { detalles: { orderBy: [asc(detallesPedido.id)], with: { adicionales: true } } },
    orderBy: [desc(pedidos.creadoEn), desc(pedidos.id)],
  });
  return filas.map(aPedidoConDetalles);
}

export async function obtenerPedido(id: number): Promise<PedidoConDetalles | undefined> {
  const fila = await db.query.pedidos.findFirst({
    where: eq(pedidos.id, id),
    with: { detalles: { orderBy: [asc(detallesPedido.id)], with: { adicionales: true } } },
  });
  return fila ? aPedidoConDetalles(fila) : undefined;
}

// Alta del pedido (VO-8). El costo de envío y el total se calculan EN EL SERVIDOR:
// el costo sale de la zona real (no se confía en el que mande el cliente) y el
// total de `armarPedido`. Inserta pedido + detalles + adicionales en una sola
// transacción. El responsable (`usuario_id`) lo persiste VO-25.
export async function crearPedido(input: PedidoInput): Promise<number> {
  // Costo de envío real desde la zona (solo si es envío a domicilio).
  let costoEnvioCentavos = 0;
  if (input.entregaDomicilio && input.zonaEnvioId != null) {
    const [zona] = await db
      .select({ costo: zonasEnvio.costoEnvioCentavos })
      .from(zonasEnvio)
      .where(eq(zonasEnvio.id, input.zonaEnvioId))
      .limit(1);
    if (!zona) {
      throw new Error('La zona de envío indicada no existe.');
    }
    costoEnvioCentavos = zona.costo;
  }

  const armado = armarPedido(input.lineas, costoEnvioCentavos, {
    descuentoCentavos: input.descuentoCentavos,
    recargoCentavos: input.recargoCentavos,
  });

  return db.transaction(async (tx) => {
    const [pedido] = await tx
      .insert(pedidos)
      .values({
        origen: input.origen,
        clienteNombre: input.clienteNombre ?? null,
        clienteTelefono: input.clienteTelefono ?? null,
        entregaDomicilio: input.entregaDomicilio,
        direccion: input.direccion ?? null,
        zonaEnvioId: input.entregaDomicilio ? (input.zonaEnvioId ?? null) : null,
        formaPago: input.formaPago,
        // "paga con" solo tiene sentido en efectivo (el schema de validación ya lo
        // garantiza; se refuerza acá).
        pagaConCentavos:
          input.formaPago === 'efectivo' ? (input.pagaConCentavos ?? null) : null,
        descuentoCentavos: armado.descuentoCentavos,
        recargoCentavos: armado.recargoCentavos,
        totalCentavos: armado.totalCentavos,
        notas: input.notas ?? null,
      })
      .returning({ id: pedidos.id });

    // Las líneas de `armado` van en el mismo orden que `input.lineas`, así que el
    // índice recupera el `productoId` (que `armarPedido` no arrastra).
    for (let i = 0; i < armado.detalles.length; i++) {
      const d = armado.detalles[i];
      const [detalle] = await tx
        .insert(detallesPedido)
        .values({
          pedidoId: pedido.id,
          productoId: input.lineas[i].productoId ?? null,
          nombreProducto: d.nombreProducto,
          cantidad: d.cantidad,
          precioUnitarioCentavos: d.precioUnitarioCentavos,
          subtotalCentavos: d.subtotalCentavos,
        })
        .returning({ id: detallesPedido.id });

      if (d.adicionales.length > 0) {
        await tx.insert(detalleAdicionales).values(
          d.adicionales.map((a) => ({
            detalleId: detalle.id,
            adicionalId: a.adicionalId ?? null,
            nombre: a.nombre,
            precioCentavos: a.precioCentavos,
          })),
        );
      }
    }

    return pedido.id;
  });
}
