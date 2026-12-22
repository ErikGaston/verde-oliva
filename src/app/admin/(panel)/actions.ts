'use server';

import { signOut } from '@/auth';

// Cierra la sesión del admin y vuelve al login.
export async function cerrarSesion() {
  await signOut({ redirectTo: '/admin/login' });
}
