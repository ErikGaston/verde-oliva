import { z } from 'zod';

// Validación de la configuración editable del local: nombre, WhatsApp destino,
// dirección, mínimo de pedido (solo-envío), "cerrado hoy" y los horarios de los 7
// días (VO-23). Hoy esos datos viven fijos en src/lib/config-local.ts; esta
// pantalla (VO-22/VO-23) los vuelve editables. Sin DB todavía (VO-1): se valida en
// el servidor; la persistencia real llega con la base. El mínimo llega en centavos
// enteros (ver src/lib/dinero.ts).

// Un tramo de atención, en minutos desde la medianoche (0-1439). Si cierra < abre,
// el tramo cruza la medianoche (ej. 20:00 a 00:30). No puede abrir y cerrar a la
// misma hora. Espeja el tipo Tramo de src/lib/horarios.ts.
const tramoSchema = z
  .object({
    abreMin: z.number().int().min(0).max(1439),
    cierraMin: z.number().int().min(0).max(1439),
  })
  .refine((t) => t.abreMin !== t.cierraMin, {
    message: 'Un tramo no puede abrir y cerrar a la misma hora',
  });

// Horario semanal: exactamente 7 días (índice 0=domingo … 6=sábado), cada uno con
// sus tramos. Un día sin tramos = cerrado.
export const horarioSemanalSchema = z
  .array(z.array(tramoSchema))
  .length(7, 'El horario debe tener los 7 días');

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
  horarios: horarioSemanalSchema,
});

export type ConfigLocalInput = z.infer<typeof configLocalInputSchema>;
