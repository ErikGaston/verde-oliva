import NextAuth from 'next-auth';
import { authConfig } from '@/auth.config';

// Convención "proxy" de Next 16 (antes "middleware"). Usa la config Edge-safe
// (sin base ni bcrypt). La verificación real de cada Server Action / route
// handler del admin va además en el servidor (defensa en profundidad):
// esconder la ruta no alcanza.
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ['/admin/:path*'],
};
