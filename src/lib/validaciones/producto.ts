import { z } from 'zod';

// Validación de la entrada de un producto (alta y edición). El precio llega en
// centavos enteros (ver src/lib/dinero.ts para convertir desde lo que escribe
// el usuario). Se valida en el servidor antes de tocar la base.
export const productoInputSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  descripcion: z.string().trim().max(500).optional(),
  // Rubro del producto (VO-21): id de la entidad `rubros`, o null si queda sin rubro.
  rubroId: z.number().int().positive('Rubro inválido').nullable(),
  precioCentavos: z
    .number()
    .int('El precio debe estar en centavos (entero)')
    .positive('El precio debe ser mayor a cero'),
  disponible: z.boolean().default(true),
});

export type ProductoInput = z.infer<typeof productoInputSchema>;
