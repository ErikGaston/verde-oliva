import { z } from 'zod';

// Validación del nombre de un rubro (alta y renombrado). La unicidad se chequea
// contra la lista (y en la base, el índice único de `rubros.nombre`).
export const rubroInputSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(60, 'Máximo 60 caracteres'),
});

export type RubroInput = z.infer<typeof rubroInputSchema>;
