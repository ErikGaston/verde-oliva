import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';
import type { Tramo } from '../horarios';

// Dinero: SIEMPRE en centavos (enteros). Nunca float ni el `int` de pesos
// enteros que usaba el legacy. Zona horaria de las fechas: Postgres guarda
// timestamptz; el formateo a America/Argentina/Cordoba va en la capa de vista.

// `en_camino` (VO-25) es un paso opcional solo para envíos; el que retira lo
// saltea. Ver la máquina de estados en src/lib/pedidos/estado.ts.
export const estadoPedido = pgEnum('estado_pedido', [
  'en_preparacion',
  'listo',
  'en_camino',
  'entregado',
  'cancelado',
]);

// La web pública NO crea pedidos: los carga el operador. `origen` registra de
// dónde vino el pedido que el operador toma.
export const origenPedido = pgEnum('origen_pedido', [
  'whatsapp',
  'mostrador',
  'telefono',
]);

// Forma de pago del pedido (VO-24). `transferencia`/`tarjeta` se cobran al
// recibir o en el mostrador; `efectivo` admite "paga con" para el vuelto.
export const formaPagoPedido = pgEnum('forma_pago_pedido', [
  'efectivo',
  'transferencia',
  'tarjeta',
]);

export const rolUsuario = pgEnum('rol_usuario', ['admin', 'operador']);

// Rubros del menú como entidad propia (VO-21): ordenables (`posicion`) y con
// estado `activo`. Reemplazan al viejo `productos.categoria` (texto libre). Un
// rubro inactivo no se muestra en el menú público ni en las solapas del POS,
// pero no borra sus productos. `nombre` único evita rubros duplicados por typo.
export const rubros = pgTable('rubros', {
  id: serial('id').primaryKey(),
  nombre: varchar('nombre', { length: 60 }).notNull().unique(),
  posicion: integer('posicion').notNull().default(0),
  activo: boolean('activo').notNull().default(true),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  actualizadoEn: timestamp('actualizado_en', { withTimezone: true }).notNull().defaultNow(),
});

export const productos = pgTable('productos', {
  id: serial('id').primaryKey(),
  nombre: varchar('nombre', { length: 120 }).notNull(),
  descripcion: text('descripcion'),
  // Rubro del producto (VO-21). Nullable: un producto puede quedar "sin rubro"
  // (recién creado, o su rubro se desactivó). `posicion` ordena el producto
  // dentro de su rubro en el menú.
  rubroId: integer('rubro_id').references(() => rubros.id),
  posicion: integer('posicion').notNull().default(0),
  precioCentavos: integer('precio_centavos').notNull(),
  disponible: boolean('disponible').notNull().default(true),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  actualizadoEn: timestamp('actualizado_en', { withTimezone: true }).notNull().defaultNow(),
});

// Adicionales con precio (VO-27): lista GLOBAL de extras (cheddar, huevo…) que
// el operador o el cliente tildan sobre cualquier ítem. No se asocia a rubro ni
// producto en el MVP (decisión D4).
export const adicionales = pgTable('adicionales', {
  id: serial('id').primaryKey(),
  nombre: varchar('nombre', { length: 80 }).notNull(),
  precioCentavos: integer('precio_centavos').notNull(),
  activo: boolean('activo').notNull().default(true),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  actualizadoEn: timestamp('actualizado_en', { withTimezone: true }).notNull().defaultNow(),
});

// Zonas de reparto con su costo de envío (decisión del 17/12/2026).
export const zonasEnvio = pgTable('zonas_envio', {
  id: serial('id').primaryKey(),
  nombre: varchar('nombre', { length: 120 }).notNull(),
  costoEnvioCentavos: integer('costo_envio_centavos').notNull().default(0),
  activa: boolean('activa').notNull().default(true),
});

export const pedidos = pgTable('pedidos', {
  id: serial('id').primaryKey(),
  estado: estadoPedido('estado').notNull().default('en_preparacion'),
  origen: origenPedido('origen').notNull(),
  clienteNombre: varchar('cliente_nombre', { length: 120 }),
  clienteTelefono: varchar('cliente_telefono', { length: 40 }),
  entregaDomicilio: boolean('entrega_domicilio').notNull().default(false),
  direccion: text('direccion'),
  zonaEnvioId: integer('zona_envio_id').references(() => zonasEnvio.id),
  // Pago (VO-24). `paga_con` solo se carga en efectivo (para el vuelto); el
  // ajuste (descuento/recargo) lo aplica solo el admin. Montos en centavos.
  formaPago: formaPagoPedido('forma_pago').notNull().default('efectivo'),
  pagaConCentavos: integer('paga_con_centavos'),
  descuentoCentavos: integer('descuento_centavos').notNull().default(0),
  recargoCentavos: integer('recargo_centavos').notNull().default(0),
  totalCentavos: integer('total_centavos').notNull().default(0),
  notas: text('notas'),
  // Responsable (VO-25): quién tomó el pedido y quién lo canceló.
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  canceladoPor: integer('cancelado_por').references(() => usuarios.id),
  // Timestamps por transición (VO-25): para medir tiempos de preparación/entrega.
  listoEn: timestamp('listo_en', { withTimezone: true }),
  enCaminoEn: timestamp('en_camino_en', { withTimezone: true }),
  entregadoEn: timestamp('entregado_en', { withTimezone: true }),
  canceladoEn: timestamp('cancelado_en', { withTimezone: true }),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  actualizadoEn: timestamp('actualizado_en', { withTimezone: true }).notNull().defaultNow(),
});

// Snapshot de nombre y precio al momento del pedido: si después cambia el
// producto, el pedido viejo conserva lo que se cobró.
export const detallesPedido = pgTable('detalles_pedido', {
  id: serial('id').primaryKey(),
  pedidoId: integer('pedido_id')
    .notNull()
    .references(() => pedidos.id, { onDelete: 'cascade' }),
  productoId: integer('producto_id').references(() => productos.id),
  nombreProducto: varchar('nombre_producto', { length: 120 }).notNull(),
  cantidad: integer('cantidad').notNull(),
  precioUnitarioCentavos: integer('precio_unitario_centavos').notNull(),
  subtotalCentavos: integer('subtotal_centavos').notNull(),
});

// Snapshot de un adicional tildado en una línea (VO-27): nombre y precio al
// momento de la venta, para que el histórico no cambie si después se edita el
// adicional. `adicionalId` queda como referencia pero es nullable (el adicional
// puede darse de baja sin romper los pedidos viejos).
export const detalleAdicionales = pgTable('detalle_adicionales', {
  id: serial('id').primaryKey(),
  detalleId: integer('detalle_id')
    .notNull()
    .references(() => detallesPedido.id, { onDelete: 'cascade' }),
  adicionalId: integer('adicional_id').references(() => adicionales.id),
  nombre: varchar('nombre', { length: 80 }).notNull(),
  precioCentavos: integer('precio_centavos').notNull(),
});

// Contraseña SIEMPRE hasheada (bcrypt/argon2), nunca en texto plano como la
// tabla Usuario del legacy.
export const usuarios = pgTable('usuarios', {
  id: serial('id').primaryKey(),
  nombre: varchar('nombre', { length: 120 }).notNull(),
  email: varchar('email', { length: 160 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  rol: rolUsuario('rol').notNull().default('operador'),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
});

// Empleados del local (VO-29, RRHH). Fichan TODOS, usen o no el sistema de
// pedidos, así que es una entidad propia, opcionalmente ligada a un `usuario`.
// El PIN de 4 dígitos va hasheado (bcrypt), nunca en texto plano: evita que uno
// fiche por otro (D7). No es único entre empleados; en el fichaje el nombre
// desambigua.
export const empleados = pgTable('empleados', {
  id: serial('id').primaryKey(),
  nombre: varchar('nombre', { length: 120 }).notNull(),
  pinHash: text('pin_hash').notNull(),
  activo: boolean('activo').notNull().default(true),
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  creadoEn: timestamp('creado_en', { withTimezone: true }).notNull().defaultNow(),
  actualizadoEn: timestamp('actualizado_en', { withTimezone: true }).notNull().defaultNow(),
});

export const tipoMarca = pgEnum('tipo_marca', ['entrada', 'salida']);

// Marcas crudas de fichaje (VO-30, RRHH): una fila por Entrada o Salida, con el
// instante exacto (timestamptz). Las jornadas (horas trabajadas) se DERIVAN de
// los pares entrada→salida en el dominio (src/lib/rrhh/fichaje.ts), no se guardan
// calculadas. El admin corrige marcas (olvidos).
export const fichajes = pgTable('fichajes', {
  id: serial('id').primaryKey(),
  empleadoId: integer('empleado_id')
    .notNull()
    .references(() => empleados.id),
  tipo: tipoMarca('tipo').notNull(),
  momento: timestamp('momento', { withTimezone: true }).notNull().defaultNow(),
});

// Configuración del local (VO-22/23): una sola fila, el CHECK lo garantiza. Si la
// fila todavía no existe se usan los valores de src/lib/config-local.ts (ver
// src/lib/db/configuracion.ts). Los horarios van como jsonb: se leen y se editan
// enteros, 7 días (índice 0 = domingo) con sus tramos en minutos.
export const configuracion = pgTable(
  'configuracion',
  {
    id: integer('id').primaryKey().default(1),
    nombre: varchar('nombre', { length: 120 }).notNull(),
    direccion: varchar('direccion', { length: 200 }).notNull(),
    whatsapp: varchar('whatsapp', { length: 15 }).notNull(),
    // Solo para envíos; 0 = sin mínimo (decisión D1).
    minimoPedidoCentavos: integer('minimo_pedido_centavos').notNull().default(0),
    // Jornada en la que se marcó "cerrado hoy", no un booleano: así se apaga solo y
    // el local no queda figurando cerrado si alguien se olvida de desactivarlo.
    cerradoElDia: date('cerrado_el_dia', { mode: 'string' }),
    horarios: jsonb('horarios').$type<Tramo[][]>().notNull(),
    actualizadoEn: timestamp('actualizado_en', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check('configuracion_fila_unica', sql`${t.id} = 1`),
    check('configuracion_minimo_no_negativo', sql`${t.minimoPedidoCentavos} >= 0`),
  ],
);

export const pedidosRelations = relations(pedidos, ({ one, many }) => ({
  zonaEnvio: one(zonasEnvio, {
    fields: [pedidos.zonaEnvioId],
    references: [zonasEnvio.id],
  }),
  detalles: many(detallesPedido),
}));

export const detallesPedidoRelations = relations(
  detallesPedido,
  ({ one, many }) => ({
    pedido: one(pedidos, {
      fields: [detallesPedido.pedidoId],
      references: [pedidos.id],
    }),
    producto: one(productos, {
      fields: [detallesPedido.productoId],
      references: [productos.id],
    }),
    adicionales: many(detalleAdicionales),
  }),
);

export const detalleAdicionalesRelations = relations(
  detalleAdicionales,
  ({ one }) => ({
    detalle: one(detallesPedido, {
      fields: [detalleAdicionales.detalleId],
      references: [detallesPedido.id],
    }),
    adicional: one(adicionales, {
      fields: [detalleAdicionales.adicionalId],
      references: [adicionales.id],
    }),
  }),
);

export const empleadosRelations = relations(empleados, ({ one, many }) => ({
  usuario: one(usuarios, {
    fields: [empleados.usuarioId],
    references: [usuarios.id],
  }),
  fichajes: many(fichajes),
}));

export const fichajesRelations = relations(fichajes, ({ one }) => ({
  empleado: one(empleados, {
    fields: [fichajes.empleadoId],
    references: [empleados.id],
  }),
}));

export const rubrosRelations = relations(rubros, ({ many }) => ({
  productos: many(productos),
}));

export const productosRelations = relations(productos, ({ one }) => ({
  rubro: one(rubros, {
    fields: [productos.rubroId],
    references: [rubros.id],
  }),
}));
