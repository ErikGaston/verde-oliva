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
  callbacks: {
    // Protege /admin: solo sesión iniciada. La ruta de login queda abierta.
    authorized({ auth, request: { nextUrl } }) {
      const estaLogueado = !!auth?.user;
      const esAdmin = nextUrl.pathname.startsWith('/admin');
      const esLogin = nextUrl.pathname === '/admin/login';

      if (esLogin) {
        if (estaLogueado) return Response.redirect(new URL('/admin', nextUrl));
        return true;
      }
      if (esAdmin) return estaLogueado;
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
