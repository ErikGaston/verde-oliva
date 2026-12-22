import { z } from 'zod';

// Validación de la entrada de un pedido cargado en el admin (alta). El operador
// carga productos, cantidades, entrega y datos del cliente; el total se calcula
// en el servidor (ver src/lib/pedidos/calculo.ts), NO se confía en el cliente.
// Modelo: docs/tecnico/modelo-de-datos.md § pedidos / detalles_pedido.

export const origenPedidoSchema = z.enum(['whatsapp', 'mostrador', 'telefono']);

// Una línea del pedido. nombreProducto y precio son snapshot al momento de la
// venta (el histórico no cambia si después se edita el producto).
export const lineaPedidoInputSchema = z.object({
  productoId: z.number().int().positive().optional(),
  nombreProducto: z
    .string()
    .trim()
    .min(1, 'Falta el nombre del producto')
    .max(120),
  cantidad: z
    .number()
    .int('La cantidad debe ser un entero')
    .positive('La cantidad debe ser mayor a cero'),
  precioUnitarioCentavos: z
    .number()
    .int('El precio debe estar en centavos (entero)')
    .nonnegative('El precio no puede ser negativo'),
});

export const pedidoInputSchema = z
  .object({
    origen: origenPedidoSchema,
    clienteNombre: z.string().trim().max(120).optional(),
    clienteTelefono: z.string().trim().max(40).optional(),
    entregaDomicilio: z.boolean().default(false),
    direccion: z.string().trim().max(300).optional(),
    zonaEnvioId: z.number().int().positive().optional(),
    notas: z.string().trim().max(500).optional(),
    lineas: z
      .array(lineaPedidoInputSchema)
      .min(1, 'El pedido necesita al menos un ítem'),
  })
  .refine((p) => !p.entregaDomicilio || !!p.direccion, {
    message: 'Falta la dirección para el envío',
    path: ['direccion'],
  })
  .refine((p) => !p.entregaDomicilio || p.zonaEnvioId != null, {
    message: 'Falta la zona de envío',
    path: ['zonaEnvioId'],
  });

export type LineaPedidoInput = z.infer<typeof lineaPedidoInputSchema>;
export type PedidoInput = z.infer<typeof pedidoInputSchema>;
