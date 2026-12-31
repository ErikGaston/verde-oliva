import type { NextAuthConfig } from 'next-auth';

// Config base, apta para el runtime Edge del middleware: NO importa la base ni
// bcrypt (eso vive en auth.ts). El provider de credenciales se agrega ahí.
export const authConfig = {
  // Detrás del proxy de Railway, Auth.js no confía en el host por defecto y el
  // login falla con UntrustedHost. Respaldo en código para no depender solo de
  // la variable AUTH_TRUST_HOST del entorno (si alguien la borra o recrea el
  // servicio, el login sigue andando).
  trustHost: true,
  pages: {
    signIn: '/admin/login',
  },
  // La protección de /admin (y el límite de peticiones) vive en `proxy.ts`, que usa
  // esta config para resolver la sesión en el Edge. El provider de credenciales se
  // agrega en auth.ts.
  providers: [],
} satisfies NextAuthConfig;
