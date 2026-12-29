import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { auth } from '@/auth';
import { RailAdmin, type SesionRail } from './_components/rail-admin';

// El panel es privado: que ningún buscador lo indexe (además de estar bloqueado en
// robots.txt). Las páginas de adentro heredan esto y solo cambian el título.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Shell del admin autenticado (route group "(panel)"): rail de navegación + área
// principal. El login (/admin/login) queda FUERA de este grupo, por eso no lleva
// el rail. La protección de /admin la aplica src/proxy.ts; acá sólo leemos la
// sesión para mostrar el usuario.
async function leerSesion(): Promise<SesionRail> {
  const session = await auth();
  return { nombre: session?.user?.name, rol: session?.user?.rol };
}

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-canvas text-ink celular:flex-col">
      {/* La sesión va como promesa, sin esperarla: así el menú y la pantalla se ven
          enseguida, y solo lo que depende del usuario espera adentro del rail. */}
      <RailAdmin sesion={leerSesion()} />
      <main className="flex min-h-dvh min-w-0 flex-1 flex-col overflow-hidden celular:min-h-0 celular:flex-auto">
        {children}
      </main>
    </div>
  );
}
