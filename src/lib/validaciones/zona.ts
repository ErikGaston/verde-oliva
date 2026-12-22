import { z } from 'zod';

// Validación de la entrada de una zona de envío (alta y edición). El costo llega
// en centavos enteros (ver src/lib/dinero.ts). Se valida en el servidor antes de
// tocar la base. Modelo: docs/tecnico/modelo-de-datos.md § zonas_envio.
export const zonaInputSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  costoEnvioCentavos: z
    .number()
    .int('El costo debe estar en centavos (entero)')
    .nonnegative('El costo no puede ser negativo'),
  activa: z.boolean().default(true),
});

export type ZonaInput = z.infer<typeof zonaInputSchema>;
