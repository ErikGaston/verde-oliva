import type { NextAuthConfig } from 'next-auth';

// Config base, apta para el runtime Edge del middleware: NO importa la base ni
// bcrypt (eso vive en auth.ts). El provider de credenciales se agrega ahí.
export const authConfig = {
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
