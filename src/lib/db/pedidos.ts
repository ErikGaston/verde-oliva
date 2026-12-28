import { asc, desc, eq } from 'drizzle-orm';
import { db } from '.';
import { detalleAdicionales, detallesPedido, pedidos, zonasEnvio } from './schema';
import { armarPedido, type PedidoArmado } from '@/lib/pedidos/armado';
import type { EstadoPedido } from '@/lib/pedidos/estado';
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

// Tipo de la transacción de Drizzle (el primer argumento del callback). Se usa
// para pasar la `tx` a los helpers de inserción de líneas.
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

// Costo de envío real desde la zona (0 si no es envío a domicilio). No se confía
// en el costo que manda el cliente. Lanza si la zona indicada no existe.
async function resolverCostoEnvio(input: PedidoInput): Promise<number> {
  if (!input.entregaDomicilio || input.zonaEnvioId == null) return 0;
  const [zona] = await db
    .select({ costo: zonasEnvio.costoEnvioCentavos })
    .from(zonasEnvio)
    .where(eq(zonasEnvio.id, input.zonaEnvioId))
    .limit(1);
  if (!zona) {
    throw new Error('La zona de envío indicada no existe.');
  }
  return zona.costo;
}

// Campos persistibles del pedido (sin estado ni timestamps de ciclo de vida): los
// comparten el alta y la edición.
function camposPedido(input: PedidoInput, armado: PedidoArmado) {
  return {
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
  };
}

// Inserta las líneas (+ adicionales) de un pedido dentro de la transacción. Las
// líneas de `armado` van en el mismo orden que `input.lineas`, así que el índice
// recupera el `productoId` (que `armarPedido` no arrastra).
async function insertarLineas(
  tx: Tx,
  pedidoId: number,
  armado: PedidoArmado,
  input: PedidoInput,
): Promise<void> {
  for (let i = 0; i < armado.detalles.length; i++) {
    const d = armado.detalles[i];
    const [detalle] = await tx
      .insert(detallesPedido)
      .values({
        pedidoId,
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
}

// Alta del pedido (VO-8): inserta pedido + líneas + adicionales en una sola
// transacción. El total y el envío se calculan en el servidor. El responsable
// (`usuario_id`) lo persiste VO-25.
export async function crearPedido(input: PedidoInput): Promise<number> {
  const costoEnvioCentavos = await resolverCostoEnvio(input);
  const armado = armarPedido(input.lineas, costoEnvioCentavos, {
    descuentoCentavos: input.descuentoCentavos,
    recargoCentavos: input.recargoCentavos,
  });
  return db.transaction(async (tx) => {
    const [pedido] = await tx
      .insert(pedidos)
      .values(camposPedido(input, armado))
      .returning({ id: pedidos.id });
    await insertarLineas(tx, pedido.id, armado, input);
    return pedido.id;
  });
}

// Edición del pedido (VO-10): reescribe sus campos y REEMPLAZA sus líneas. No toca
// el estado ni los timestamps de ciclo de vida. El llamador ya verificó que el
// pedido existe y que `puedeEditar(estado)`.
export async function actualizarPedido(id: number, input: PedidoInput): Promise<void> {
  const costoEnvioCentavos = await resolverCostoEnvio(input);
  const armado = armarPedido(input.lineas, costoEnvioCentavos, {
    descuentoCentavos: input.descuentoCentavos,
    recargoCentavos: input.recargoCentavos,
  });
  await db.transaction(async (tx) => {
    await tx
      .update(pedidos)
      .set({ ...camposPedido(input, armado), actualizadoEn: new Date() })
      .where(eq(pedidos.id, id));
    // Reemplaza las líneas: borra las existentes (cascade borra sus adicionales) y
    // reinserta las nuevas con sus snapshots.
    await tx.delete(detallesPedido).where(eq(detallesPedido.pedidoId, id));
    await insertarLineas(tx, id, armado, input);
  });
}

// Estado + tipo de entrega actuales del pedido, para validar las transiciones en
// el servidor (no se confía en lo que manda el cliente). `undefined` si no existe.
export async function obtenerEstadoPedido(
  id: number,
): Promise<{ estado: EstadoPedido; entregaDomicilio: boolean } | undefined> {
  const [fila] = await db
    .select({ estado: pedidos.estado, entregaDomicilio: pedidos.entregaDomicilio })
    .from(pedidos)
    .where(eq(pedidos.id, id))
    .limit(1);
  return fila;
}

// Cambia el estado y sella el timestamp de la transición (VO-25). El llamador ya
// validó la transición contra el estado real.
export async function actualizarEstado(id: number, nuevo: EstadoPedido): Promise<void> {
  const sello =
    nuevo === 'listo'
      ? { listoEn: new Date() }
      : nuevo === 'en_camino'
        ? { enCaminoEn: new Date() }
        : nuevo === 'entregado'
          ? { entregadoEn: new Date() }
          : {};
  await db
    .update(pedidos)
    .set({ estado: nuevo, ...sello, actualizadoEn: new Date() })
    .where(eq(pedidos.id, id));
}

// Marca el pedido como cancelado y sella `cancelado_en`. Quién canceló
// (`cancelado_por`) lo persiste VO-25.
export async function marcarCancelado(id: number): Promise<void> {
  await db
    .update(pedidos)
    .set({ estado: 'cancelado', canceladoEn: new Date(), actualizadoEn: new Date() })
    .where(eq(pedidos.id, id));
}

// Borrado real del pedido (solo para corregir un error de carga, solo admin).
// Cascade borra sus detalles y adicionales.
export async function borrarPedido(id: number): Promise<void> {
  await db.delete(pedidos).where(eq(pedidos.id, id));
}
