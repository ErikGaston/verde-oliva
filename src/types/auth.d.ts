import type { DefaultSession } from 'next-auth';

type Rol = 'admin' | 'operador';

// Suma el rol del usuario a la sesión y al JWT (sin usar `any`).
declare module 'next-auth' {
  interface Session {
    user: { rol?: Rol } & DefaultSession['user'];
  }
  interface User {
    rol?: Rol;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    rol?: Rol;
  }
}
