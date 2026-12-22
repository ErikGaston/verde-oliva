import { z } from 'zod';

// Validación de la configuración editable del local: nombre, WhatsApp destino,
// dirección, mínimo de pedido (solo-envío) y "cerrado hoy". Hoy esos datos viven
// fijos en src/lib/config-local.ts; esta pantalla (VO-22) los vuelve editables.
// Sin DB todavía (VO-1): se valida en el servidor; la persistencia real llega con
// la base. El mínimo llega en centavos enteros (ver src/lib/dinero.ts).
export const configLocalInputSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre del local es obligatorio').max(120),
  direccion: z.string().trim().min(1, 'La dirección o zona es obligatoria').max(200),
  // Formato internacional, solo dígitos (54 + 9 + área + número).
  whatsapp: z
    .string()
    .trim()
    .regex(/^\d{11,15}$/, 'Solo dígitos, formato internacional (ej. 5493515550100)'),
  minimoPedidoCentavos: z
    .number()
    .int('El mínimo debe estar en centavos (entero)')
    .nonnegative('El mínimo no puede ser negativo'),
  cerradoHoy: z.boolean().default(false),
});

export type ConfigLocalInput = z.infer<typeof configLocalInputSchema>;
