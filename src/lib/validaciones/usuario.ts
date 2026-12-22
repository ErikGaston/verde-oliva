import { z } from 'zod';

// Validación de usuarios del staff del admin (VO-13) y de las credenciales de
// login. La contraseña se hashea antes de guardar (nunca en texto plano, ver
// docs/tecnico/modelo-de-datos.md § usuarios). Acá se valida lo que escribe el
// admin antes de tocar la base.

export const rolUsuarioSchema = z.enum(['admin', 'operador']);

export const usuarioInputSchema = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  email: z.string().trim().toLowerCase().email('Email inválido').max(160),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  rol: rolUsuarioSchema.default('operador'),
});

// Credenciales de login: solo presencia y formato, sin regla de fuerza (la fuerza
// se exige al crear el usuario, no al entrar).
export const credencialesSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

export type RolUsuario = z.infer<typeof rolUsuarioSchema>;
export type UsuarioInput = z.infer<typeof usuarioInputSchema>;
export type Credenciales = z.infer<typeof credencialesSchema>;
