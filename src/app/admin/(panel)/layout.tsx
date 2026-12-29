import type { ReactNode } from 'react';
import { auth } from '@/auth';
import { RailAdmin } from './_components/rail-admin';

// Shell del admin autenticado (route group "(panel)"): rail de navegación + área
// principal. El login (/admin/login) queda FUERA de este grupo, por eso no lleva
// el rail. La protección de /admin la aplica src/proxy.ts; acá sólo leemos la
// sesión para mostrar el usuario.
// Ruta dinámica (depende de la sesión), no se prerenderiza.
export const instant = false;

export default async function PanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-dvh bg-canvas text-ink celular:flex-col">
      <RailAdmin nombre={session?.user?.name} rol={session?.user?.rol} />
      <main className="flex min-h-dvh min-w-0 flex-1 flex-col overflow-hidden celular:min-h-0 celular:flex-auto">
        {children}
      </main>
    </div>
  );
}
