'use server';

import { AuthError } from 'next-auth';
import { headers } from 'next/headers';
import { loginBloqueado, signIn } from '@/auth';

export type EstadoLogin = { error?: string; email?: string };

// Server Action del login. Con `redirectTo`, `signIn` SIEMPRE lanza:
// - éxito → lanza el redirect de Next (NEXT_REDIRECT), que NO es AuthError: se
//   reenvía para que Next navegue a /admin.
// - credenciales inválidas → lanza AuthError: devolvemos un mensaje genérico
//   (sin revelar si falló el email o la contraseña).
export async function autenticar(
  _prevState: EstadoLogin,
  formData: FormData,
): Promise<EstadoLogin> {
  try {
    await signIn('credentials', {
      email: formData.get('email'),
      password: formData.get('password'),
      redirectTo: '/admin',
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      // Si la IP quedó bloqueada por intentos fallidos, se lo decimos para que el
      // operador sepa que tiene que esperar (el freno real vive en authorize()).
      const bloqueado = loginBloqueado(await headers());
      // Preserva el email tipeado (React 19 resetea el form tras la action) sin
      // conservar la contraseña.
      return {
        error: bloqueado
          ? 'Demasiados intentos. Esperá un minuto y probá de nuevo.'
          : 'Email o contraseña incorrectos.',
        email: String(formData.get('email') ?? ''),
      };
    }
    throw error;
  }
}
