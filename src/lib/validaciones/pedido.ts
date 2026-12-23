import { z } from 'zod';

// Validación de la entrada de un pedido cargado en el admin (alta). El operador
// carga productos, cantidades, entrega y datos del cliente; el total se calcula
// en el servidor (ver src/lib/pedidos/calculo.ts), NO se confía en el cliente.
// Modelo: docs/tecnico/modelo-de-datos.md § pedidos / detalles_pedido.

export const origenPedidoSchema = z.enum(['whatsapp', 'mostrador', 'telefono']);

// Forma de pago (VO-24). `transferencia` y `tarjeta` se cobran al recibir/en el
// mostrador; `efectivo` admite cargar "paga con" para calcular el vuelto.
export const formaPagoSchema = z.enum(['efectivo', 'transferencia', 'tarjeta']);

// Un adicional tildado sobre una línea (VO-27). nombre y precio son snapshot al
// momento de la venta (lista global, ver src/lib/validaciones/adicional.ts).
export const adicionalLineaInputSchema = z.object({
  adicionalId: z.number().int().positive().optional(),
  nombre: z.string().trim().min(1, 'Falta el nombre del adicional').max(80),
  precioCentavos: z
    .number()
    .int('El precio debe estar en centavos (entero)')
    .nonnegative('El precio no puede ser negativo'),
});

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
  // Opcional por retrocompat (VO-8/24 no lo pasan); el server usa `?? []`.
  adicionales: z.array(adicionalLineaInputSchema).optional(),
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
    // Pago (VO-24). El ajuste (descuento/recargo) es solo admin: el server lo
    // ignora para el operador (ver la acción), no se confía en el cliente.
    formaPago: formaPagoSchema,
    pagaConCentavos: z
      .number()
      .int('El monto debe estar en centavos (entero)')
      .nonnegative('El monto no puede ser negativo')
      .optional(),
    descuentoCentavos: z.number().int().nonnegative().default(0),
    recargoCentavos: z.number().int().nonnegative().default(0),
  })
  .refine((p) => !p.entregaDomicilio || !!p.direccion, {
    message: 'Falta la dirección para el envío',
    path: ['direccion'],
  })
  .refine((p) => !p.entregaDomicilio || p.zonaEnvioId != null, {
    message: 'Falta la zona de envío',
    path: ['zonaEnvioId'],
  })
  // "paga con" solo tiene sentido en efectivo.
  .refine((p) => p.formaPago === 'efectivo' || p.pagaConCentavos == null, {
    message: 'El monto con el que paga el cliente solo aplica a efectivo',
    path: ['pagaConCentavos'],
  })
  // Un pedido no puede tener a la vez descuento y recargo.
  .refine((p) => p.descuentoCentavos === 0 || p.recargoCentavos === 0, {
    message: 'No se puede aplicar descuento y recargo a la vez',
    path: ['descuentoCentavos'],
  });

export type AdicionalLineaInput = z.infer<typeof adicionalLineaInputSchema>;
export type LineaPedidoInput = z.infer<typeof lineaPedidoInputSchema>;
export type PedidoInput = z.infer<typeof pedidoInputSchema>;
export type FormaPago = z.infer<typeof formaPagoSchema>;
