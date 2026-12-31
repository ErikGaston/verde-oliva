import NextAuth from 'next-auth';
import { NextResponse } from 'next/server';
import { authConfig } from '@/auth.config';
import { ipDeCliente } from '@/lib/seguridad/ip';
import { crearLimitador } from '@/lib/seguridad/limite-intentos';

// Convención "proxy" de Next 16 (antes "middleware"). Corre antes de cada request
// de la app. Hace dos cosas, en orden:
//
//  1. Límite GENERAL por IP, para que nadie sature la app (scrapers, floods, bots).
//     Es best-effort y por proceso (una instancia en Railway Hobby); el límite
//     ESTRICTO del login contra fuerza bruta vive aparte, en authorize() de auth.ts.
//     Generoso a propósito: el admin pollea /pedidos/novedades cada 15s (~4/min)
//     más navegación, y el local puede compartir una IP (POS + celular). 120/min
//     no roza el uso normal, pero corta en seco un flood automatizado.
//
//  2. La protección de /admin: solo con sesión. La config es Edge-safe (sin base ni
//     bcrypt). La verificación real de cada Server Action / route handler del admin
//     va ADEMÁS en el servidor (defensa en profundidad): esconder la ruta no alcanza.
const PETICIONES_MAX = 120;
const VENTANA_MS = 60_000;
const limitador = crearLimitador(PETICIONES_MAX, VENTANA_MS);

export default NextAuth(authConfig).auth((req) => {
  const { permitido, reintentarEnMs } = limitador.contar(ipDeCliente(req.headers));
  if (!permitido) {
    const segundos = Math.max(1, Math.ceil(reintentarEnMs / 1000));
    return new NextResponse('Demasiadas solicitudes. Esperá unos segundos y probá de nuevo.', {
      status: 429,
      headers: { 'Retry-After': String(segundos), 'Cache-Control': 'no-store' },
    });
  }

  const { nextUrl } = req;
  const estaLogueado = !!req.auth?.user;
  const esAdmin = nextUrl.pathname.startsWith('/admin');
  const esLogin = nextUrl.pathname === '/admin/login';

  // Login: si ya hay sesión, al panel; si no, se muestra.
  if (esLogin) {
    if (estaLogueado) return NextResponse.redirect(new URL('/admin', nextUrl));
    return NextResponse.next();
  }
  // Resto de /admin: sin sesión, al login.
  if (esAdmin && !estaLogueado) {
    return NextResponse.redirect(new URL('/admin/login', nextUrl));
  }
  // Rutas públicas (`/`, `/menu`, `/fichaje`, …): pasan.
  return NextResponse.next();
});

export const config = {
  // Corre sobre las rutas de la app (páginas, Server Actions, route handlers), NO
  // sobre los assets estáticos ni las imágenes: contarlos inflaría el límite y
  // cortaría la carga normal de una página.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|img/|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|woff|woff2|ttf)$).*)',
  ],
};
