import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { authConfig } from './auth.config';
import { db } from './lib/db';
import { usuarios } from './lib/db/schema';
import { ipDeCliente } from './lib/seguridad/ip';
import { crearLimitador } from './lib/seguridad/limite-intentos';

const credencialesSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Freno de fuerza bruta en el login, por IP: tras MAX_FALLOS intentos fallidos se
// bloquea esa IP por BLOQUEO_MS. Va acá, en authorize(), porque es el único punto
// por el que pasan TODOS los intentos (el formulario y un POST directo al endpoint
// de Auth.js). Por IP y no por cuenta, para que un atacante no pueda dejar afuera
// al dueño golpeándole el email; bcrypt ya hace lenta cada prueba, esto la corta.
const MAX_FALLOS = 5;
const BLOQUEO_MS = 60_000;
const limitadorLogin = crearLimitador(MAX_FALLOS, BLOQUEO_MS);

/**
 * ¿La IP de este request está bloqueada por intentos fallidos? Lo usa la Server
 * Action del login para mostrar el mensaje de "demasiados intentos" sin filtrar si
 * el email existe. Solo lee: no cuenta un intento.
 */
export function loginBloqueado(headers: Headers): boolean {
  return !limitadorLogin.revisar(ipDeCliente(headers)).permitido;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  session: { strategy: 'jwt' },
  providers: [
    Credentials({
      async authorize(credentials, request) {
        const parsed = credencialesSchema.safeParse(credentials);
        if (!parsed.success) return null;

        // IP del request (Auth.js pasa el Request original). Si la IP ya está
        // bloqueada por fallos previos, ni siquiera consultamos la base ni bcrypt.
        const ip = ipDeCliente(request?.headers ?? new Headers());
        if (!limitadorLogin.revisar(ip).permitido) return null;

        const { email, password } = parsed.data;
        const [user] = await db
          .select()
          .from(usuarios)
          .where(eq(usuarios.email, email))
          .limit(1);
        if (!user) {
          limitadorLogin.contar(ip);
          return null;
        }

        const coincide = await bcrypt.compare(password, user.passwordHash);
        if (!coincide) {
          limitadorLogin.contar(ip);
          return null;
        }

        // Login correcto: se limpia el contador de esa IP.
        limitadorLogin.limpiar(ip);

        return {
          id: String(user.id),
          name: user.nombre,
          email: user.email,
          rol: user.rol,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.rol = user.rol;
      return token;
    },
    session({ session, token }) {
      if (token.rol) session.user.rol = token.rol as 'admin' | 'operador';
      return session;
    },
  },
});
