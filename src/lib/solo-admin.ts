import { auth } from '@/auth';

/**
 * Para las Server Actions que tocan catálogo o configuración: son solo del
 * administrador (decisión D2). Devuelve el mensaje de error, o null si puede
 * seguir. Va DENTRO de cada acción: una Server Action es un endpoint POST sin la
 * sesión de la página, esconder el link no alcanza.
 */
export async function errorSiNoEsAdmin(): Promise<string | null> {
  const session = await auth();
  if (!session?.user) return 'Se cerró la sesión. Iniciá sesión de nuevo.';
  if (session.user.rol !== 'admin') return 'Solo un administrador puede hacer este cambio.';
  return null;
}
