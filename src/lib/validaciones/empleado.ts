import { z } from 'zod';

// Validación de empleados del local (VO-29, RRHH). El PIN de 4 dígitos se hashea
// antes de guardar (bcrypt, nunca en texto plano, misma regla que las contraseñas
// del admin; ver docs/producto/modulos.md § 11). Acá se valida lo que escribe el
// admin antes de tocar la base. El PIN no es único entre empleados: en el fichaje
// (VO-30) primero se elige el nombre, así que el nombre desambigua.

export const empleadoInputSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  pin: z
    .string()
    .trim()
    .regex(/^\d{4}$/, 'El PIN tiene que ser de 4 dígitos'),
  activo: z.boolean().default(true),
  // Vínculo opcional a un usuario del sistema; null = sin usuario.
  usuarioId: z.number().int().positive().nullable().optional(),
});

export type EmpleadoInput = z.infer<typeof empleadoInputSchema>;
