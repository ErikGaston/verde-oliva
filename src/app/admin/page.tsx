import { auth, signOut } from '@/auth';

// Ruta dinámica: depende de la sesión (cookies en request-time), no se
// prerenderiza (Cache Components de Next 16).
export const instant = false;

// Placeholder: confirma que la sesión del admin funciona. El panel real se
// construye más adelante con /feature.
export default async function AdminHome() {
  const session = await auth();

  async function cerrarSesion() {
    'use server';
    await signOut({ redirectTo: '/admin/login' });
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold">Panel — Verde Oliva</h1>
      <p className="text-sm text-neutral-600">
        Sesión iniciada como {session?.user?.name ?? session?.user?.email}.
      </p>
      <form action={cerrarSesion}>
        <button type="submit" className="rounded border px-3 py-2">
          Cerrar sesión
        </button>
      </form>
    </main>
  );
}
