import { z } from 'zod';

// Un adicional del catálogo (VO-27): lista GLOBAL con precio que el operador o
// el cliente tildan sobre cualquier ítem del pedido. No se asocia a rubro ni a
// producto en el MVP (decisión D4). El snapshot que queda en la línea del
// pedido se valida en src/lib/validaciones/pedido.ts (adicionalLineaInputSchema).

export const adicionalInputSchema = z.object({
  nombre: z.string().trim().min(1, 'Falta el nombre del adicional').max(80),
  precioCentavos: z
    .number()
    .int('El precio debe estar en centavos (entero)')
    .nonnegative('El precio no puede ser negativo'),
  activo: z.boolean().default(true),
});

export type AdicionalInput = z.infer<typeof adicionalInputSchema>;
