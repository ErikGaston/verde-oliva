import { asc, count, desc, eq, inArray, max } from 'drizzle-orm';
import { db } from '.';
import {
  adicionales,
  detalleAdicionales,
  detallesPedido,
  pedidos,
  productos,
  usuarios,
  zonasEnvio,
} from './schema';
import { armarLibreta, type ClienteLibreta } from '@/lib/clientes/libreta';
import { armarPedido, type PedidoArmado } from '@/lib/pedidos/armado';
import type { EstadoPedido } from '@/lib/pedidos/estado';
import type { PedidoInput } from '@/lib/validaciones/pedido';

// Capa de acceso a `pedidos` (+ `detalles_pedido` y `detalle_adicionales`). Las
// rutas y acciones pasan por acá, no arman queries sueltas (regla de la skill
// `datos-drizzle`). Mismo patrón que `productos.ts`.

// Vista de un pedido con sus líneas para el admin (lista y detalle).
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
  // Nombre de la zona de envío, desde `zonas_envio`. `null` si el pedido se retira.
  zonaNombre: string | null;
  // Nombres del responsable (quién tomó el pedido) y de quién lo canceló,
  // resueltos desde `usuarios` por `usuario_id`/`cancelado_por` (VO-25). `null` si
  // el pedido no tiene responsable registrado o el usuario fue borrado.
  responsable: string | null;
  canceladoPorNombre: string | null;
};

// Fila que devuelve la relational query: el pedido completo + sus detalles, cada
// uno con sus adicionales, más el nombre de la zona de envío. El resultado real es un superconjunto (trae todas las
// columnas), así que es asignable a este tipo.
type FilaConDetalles = typeof pedidos.$inferSelect & {
  zonaEnvio: Pick<typeof zonasEnvio.$inferSelect, 'nombre'> | null;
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

function aPedidoConDetalles(
  fila: FilaConDetalles,
  nombrePorId: Map<number, string>,
): PedidoConDetalles {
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
    zonaNombre: fila.zonaEnvio?.nombre ?? null,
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
    responsable: fila.usuarioId != null ? (nombrePorId.get(fila.usuarioId) ?? null) : null,
    canceladoPorNombre: fila.canceladoPor != null ? (nombrePorId.get(fila.canceladoPor) ?? null) : null,
  };
}

// Resuelve en una sola consulta los nombres de los usuarios referenciados por los
// pedidos (responsable y quién canceló), para no hacer un join por fila.
async function nombresDeUsuarios(filas: FilaConDetalles[]): Promise<Map<number, string>> {
  const ids = new Set<number>();
  for (const f of filas) {
    if (f.usuarioId != null) ids.add(f.usuarioId);
    if (f.canceladoPor != null) ids.add(f.canceladoPor);
  }
  if (ids.size === 0) return new Map();
  const filasU = await db
    .select({ id: usuarios.id, nombre: usuarios.nombre })
    .from(usuarios)
    .where(inArray(usuarios.id, [...ids]));
  return new Map(filasU.map((u) => [u.id, u.nombre]));
}

// Relaciones que trae la vista de un pedido: líneas, adicionales y zona de envío.
const CON_DETALLES = {
  detalles: { orderBy: [asc(detallesPedido.id)], with: { adicionales: true as const } },
  zonaEnvio: { columns: { nombre: true as const } },
};

// Lista de pedidos (más nuevos primero), con líneas y adicionales. Es la cola del
// admin (VO-9).
export async function listarPedidos(): Promise<PedidoConDetalles[]> {
  const filas = await db.query.pedidos.findMany({
    with: CON_DETALLES,
    orderBy: [desc(pedidos.creadoEn), desc(pedidos.id)],
  });
  const nombrePorId = await nombresDeUsuarios(filas);
  return filas.map((f) => aPedidoConDetalles(f, nombrePorId));
}

export async function obtenerPedido(id: number): Promise<PedidoConDetalles | undefined> {
  const fila = await db.query.pedidos.findFirst({
    where: eq(pedidos.id, id),
    with: CON_DETALLES,
  });
  if (!fila) return undefined;
  const nombrePorId = await nombresDeUsuarios([fila]);
  return aPedidoConDetalles(fila, nombrePorId);
}

// `firma` cambia si se crea, edita, avanza, cancela o borra cualquier pedido (todas
// las mutaciones de este archivo sellan `actualizado_en`).
export type NovedadesPedidos = { firma: string; ultimoId: number | null };

/** Resumen barato del estado de la cola, para saber si hay que volver a leerla. */
export async function novedadesPedidos(): Promise<NovedadesPedidos> {
  const [fila] = await db
    .select({
      cantidad: count(),
      ultimoId: max(pedidos.id),
      ultimoCambio: max(pedidos.actualizadoEn),
    })
    .from(pedidos);
  return {
    firma: `${fila.cantidad}-${fila.ultimoId ?? 0}-${fila.ultimoCambio?.getTime() ?? 0}`,
    ultimoId: fila.ultimoId,
  };
}

// Libreta de clientes (VO-26): se DERIVA de los pedidos pasados (no hay tabla
// `clientes`). Trae nombre/teléfono/dirección de cada pedido y el dominio puro
// `armarLibreta` agrupa por teléfono y se queda con el dato más reciente. Al tomar
// un pedido, reconocer el teléfono autocompleta nombre y dirección.
export async function listarClientesLibreta(): Promise<ClienteLibreta[]> {
  const filas = await db
    .select({
      clienteNombre: pedidos.clienteNombre,
      clienteTelefono: pedidos.clienteTelefono,
      direccion: pedidos.direccion,
      fecha: pedidos.creadoEn,
    })
    .from(pedidos);
  return armarLibreta(filas);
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
  // Un producto o un adicional se puede haber borrado (o renombrado) mientras se
  // cargaba o editaba el pedido. La línea guarda nombre y precio, así que vale igual:
  // solo se descarta el id que ya no existe, en vez de rechazar todo el pedido.
  const idsProducto = input.lineas.flatMap((l) => l.productoId ?? []);
  const idsAdicional = armado.detalles.flatMap((d) => d.adicionales.flatMap((a) => a.adicionalId ?? []));
  const productosQueExisten = new Set(
    idsProducto.length === 0
      ? []
      : (
          await tx.select({ id: productos.id }).from(productos).where(inArray(productos.id, idsProducto))
        ).map((p) => p.id),
  );
  const adicionalesQueExisten = new Set(
    idsAdicional.length === 0
      ? []
      : (
          await tx
            .select({ id: adicionales.id })
            .from(adicionales)
            .where(inArray(adicionales.id, idsAdicional))
        ).map((a) => a.id),
  );
  const siExiste = (id: number | undefined, existentes: Set<number>) =>
    id !== undefined && existentes.has(id) ? id : null;

  for (let i = 0; i < armado.detalles.length; i++) {
    const d = armado.detalles[i];
    const [detalle] = await tx
      .insert(detallesPedido)
      .values({
        pedidoId,
        productoId: siExiste(input.lineas[i].productoId, productosQueExisten),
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
          adicionalId: siExiste(a.adicionalId, adicionalesQueExisten),
          nombre: a.nombre,
          precioCentavos: a.precioCentavos,
        })),
      );
    }
  }
}

// Resuelve el id del usuario de la sesión por su email. `session.user.id` no está
// poblado (el callback de Auth.js solo expone el rol), así que el responsable se
// identifica por email (mismo criterio que VO-13). `null` si no se encuentra.
export async function obtenerUsuarioIdPorEmail(email: string): Promise<number | null> {
  const [u] = await db
    .select({ id: usuarios.id })
    .from(usuarios)
    .where(eq(usuarios.email, email))
    .limit(1);
  return u?.id ?? null;
}

// Alta del pedido (VO-8): inserta pedido + líneas + adicionales en una sola
// transacción. El total y el envío se calculan en el servidor. `usuarioId` es el
// responsable que tomó el pedido (VO-25); `null` si no se pudo resolver.
export async function crearPedido(
  input: PedidoInput,
  usuarioId: number | null = null,
): Promise<number> {
  const costoEnvioCentavos = await resolverCostoEnvio(input);
  const armado = armarPedido(input.lineas, costoEnvioCentavos, {
    descuentoCentavos: input.descuentoCentavos,
    recargoCentavos: input.recargoCentavos,
  });
  return db.transaction(async (tx) => {
    const [pedido] = await tx
      .insert(pedidos)
      .values({ ...camposPedido(input, armado), usuarioId })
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

// Marca el pedido como cancelado, sella `cancelado_en` y registra quién lo canceló
// (`cancelado_por`, VO-25). `canceladoPor` es `null` si no se pudo resolver.
export async function marcarCancelado(
  id: number,
  canceladoPor: number | null = null,
): Promise<void> {
  await db
    .update(pedidos)
    .set({
      estado: 'cancelado',
      canceladoPor,
      canceladoEn: new Date(),
      actualizadoEn: new Date(),
    })
    .where(eq(pedidos.id, id));
}

// Borrado real del pedido (solo para corregir un error de carga, solo admin).
// Cascade borra sus detalles y adicionales.
export async function borrarPedido(id: number): Promise<void> {
  await db.delete(pedidos).where(eq(pedidos.id, id));
}
