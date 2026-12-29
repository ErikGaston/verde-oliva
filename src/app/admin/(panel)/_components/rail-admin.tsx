'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, use, useRef, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { cerrarSesion } from '../actions';

type Item = { href: string; label: string; icon: ReactNode };

const ICON = 'h-6 w-6';

const items: Item[] = [
  {
    href: '/admin',
    label: 'Inicio',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M4 11l8-7 8 7M6 10v9h12v-9" />
      </svg>
    ),
  },
  {
    href: '/admin/pedidos/nuevo',
    label: 'Tomar pedido',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden>
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
  },
  {
    href: '/admin/pedidos',
    label: 'Pedidos',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M4 6h16M4 12h16M4 18h10" />
      </svg>
    ),
  },
  {
    href: '/admin/productos',
    label: 'Productos',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M4 10h16" />
      </svg>
    ),
  },
  {
    href: '/admin/zonas',
    label: 'Zonas de envío',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    ),
  },
];

// Solo el administrador ve estos ítems (decisión D2: lo que toca plata o
// configuración); van aparte, abajo del rail, con un divisor.
const itemsSoloAdmin: Item[] = [
  {
    href: '/admin/rubros',
    label: 'Rubros',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M3 6h18M3 12h18M3 18h18" />
        <circle cx="7" cy="6" r="1" fill="currentColor" stroke="none" />
        <circle cx="7" cy="12" r="1" fill="currentColor" stroke="none" />
        <circle cx="7" cy="18" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    href: '/admin/adicionales',
    label: 'Adicionales',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M4 13h16M5 13a7 7 0 0 1 14 0M6 17h12M10 9h4M12 7v4" />
      </svg>
    ),
  },
  {
    href: '/admin/reportes',
    label: 'Reportes',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6" />
      </svg>
    ),
  },
  {
    href: '/admin/empleados',
    label: 'Empleados',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <circle cx="12" cy="7" r="3.2" />
        <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
      </svg>
    ),
  },
  {
    href: '/admin/horas',
    label: 'Horas',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </svg>
    ),
  },
  {
    href: '/admin/usuarios',
    label: 'Usuarios',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <circle cx="9" cy="8" r="3.2" />
        <path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 7.5a3 3 0 0 1 0 5.6M18 19a5 5 0 0 0-3-4.6" />
      </svg>
    ),
  },
  {
    href: '/admin/configuracion',
    label: 'Configuración',
    icon: (
      <svg className={ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 13a7.9 7.9 0 0 0 0-2l1.7-1.3-1.8-3.1-2 .8a7.6 7.6 0 0 0-1.7-1l-.3-2.1H9.7l-.3 2.1a7.6 7.6 0 0 0-1.7 1l-2-.8-1.8 3.1L5.6 11a7.9 7.9 0 0 0 0 2l-1.7 1.3 1.8 3.1 2-.8a7.6 7.6 0 0 0 1.7 1l.3 2.1h3.6l.3-2.1a7.6 7.6 0 0 0 1.7-1l2 .8 1.8-3.1z" />
      </svg>
    ),
  },
];

// Resalta el item cuyo href es el prefijo más largo de la ruta actual, así
// /admin/pedidos/nuevo marca "Tomar pedido" y no "Pedidos".
function hrefActivo(pathname: string, lista: Item[]): string | undefined {
  return lista
    .filter((it) =>
      it.href === '/admin'
        ? pathname === '/admin'
        : pathname === it.href || pathname.startsWith(`${it.href}/`),
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

const ROL_LABEL: Record<string, string> = {
  admin: 'Administrador',
  operador: 'Operador',
};

export type SesionRail = { nombre?: string | null; rol?: string | null };
type PropsRail = { sesion: Promise<SesionRail> };

function Marca({ alNavegar }: { alNavegar?: () => void }) {
  return (
    <Link
      href="/admin"
      onClick={alNavegar}
      aria-label="Ir al inicio del panel"
      className="flex items-center gap-3 rounded-xl"
    >
      <Image
        src="/img/logo.png"
        alt="Verde Oliva"
        width={40}
        height={40}
        className="h-10 w-10 rounded-full object-cover"
      />
      <div className="leading-tight">
        <div className="font-display font-extrabold text-cream">Verde Oliva</div>
        <div className="text-[11px] text-cream/60">Admin</div>
      </div>
    </Link>
  );
}

function LinkRail({ item, activo, alNavegar, children }: {
  item: Item;
  activo: boolean;
  alNavegar?: () => void;
  children?: ReactNode;
}) {
  return (
    <Link
      href={item.href}
      onClick={alNavegar}
      aria-current={activo ? 'page' : undefined}
      className={`flex h-11 items-center gap-3 rounded-xl px-4 celular:h-12 ${
        activo ? 'bg-cream text-olive-800' : 'hover:bg-white/5'
      }`}
    >
      {item.icon}
      {children ?? item.label}
    </Link>
  );
}

// Links + usuario. Lo comparten el rail de la POS y el menú del celular
// (`alNavegar` cierra ese menú al tocar un link). Los links de todos se ven enseguida;
// los del administrador y el usuario esperan la sesión, cada uno en su Suspense.
function Navegacion({ sesion, alNavegar }: PropsRail & { alNavegar?: () => void }) {
  return (
    <>
      <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-3 text-[15px] font-semibold celular:space-y-1">
        {/* La ruta actual tampoco se sabe al prerenderizar las pantallas con id: mientras
            tanto van los mismos links, sin resaltar. */}
        <Suspense fallback={<Links lista={items} alNavegar={alNavegar} />}>
          <LinksConActivo alNavegar={alNavegar} />
        </Suspense>
        <Suspense fallback={null}>
          <LinksDelAdministrador sesion={sesion} alNavegar={alNavegar} />
        </Suspense>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <Suspense fallback={<UsuarioCargando />}>
            <Usuario sesion={sesion} />
          </Suspense>
          <form action={cerrarSesion}>
            <BotonSalir />
          </form>
        </div>
      </div>
    </>
  );
}

function useActivo(): string | undefined {
  return hrefActivo(usePathname(), [...items, ...itemsSoloAdmin]);
}

function Links({ lista, activo, alNavegar }: {
  lista: Item[];
  activo?: string;
  alNavegar?: () => void;
}) {
  return lista.map((it) => (
    <LinkRail key={it.href} item={it} activo={it.href === activo} alNavegar={alNavegar} />
  ));
}

function LinksConActivo({ alNavegar }: { alNavegar?: () => void }) {
  return <Links lista={items} activo={useActivo()} alNavegar={alNavegar} />;
}

function LinksDelAdministrador({ sesion, alNavegar }: PropsRail & { alNavegar?: () => void }) {
  const activo = useActivo();
  if (use(sesion).rol !== 'admin') return null;
  return (
    <>
      <div className="my-2 border-t border-white/10" />
      {itemsSoloAdmin.map((it) => (
        <LinkRail key={it.href} item={it} activo={it.href === activo} alNavegar={alNavegar}>
          <span className="flex-1">{it.label}</span>
          <span className="text-[10px] font-bold uppercase tracking-wide opacity-60">Admin</span>
        </LinkRail>
      ))}
    </>
  );
}

function Usuario({ sesion }: PropsRail) {
  const { nombre, rol } = use(sesion);
  return (
    <>
      <div className="grid h-9 w-9 place-items-center rounded-full bg-cream/20 font-bold text-cream">
        {(nombre ?? 'A').trim().charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[13px] font-semibold text-cream">{nombre ?? 'Usuario'}</div>
        <div className="truncate text-[11px] text-cream/50">{rol ? (ROL_LABEL[rol] ?? rol) : 'Admin'}</div>
      </div>
    </>
  );
}

function UsuarioCargando() {
  return (
    <>
      <span className="h-9 w-9 rounded-full bg-cream/20" />
      <span className="h-[30px] min-w-0 flex-1" />
    </>
  );
}

function BotonSalir() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg px-2 py-1 text-[12px] font-semibold text-cream/70 hover:bg-white/5 hover:text-cream disabled:opacity-60 celular:h-11 celular:px-3"
    >
      {pending ? 'Saliendo…' : 'Salir'}
    </button>
  );
}

export function RailAdmin({ sesion }: PropsRail) {
  return (
    <>
      {/* Con todos los ítems del administrador entra justo en los 768 px de la POS; si la
          ventana es más baja, los links se deslizan y el usuario queda siempre a la vista. */}
      <aside className="sticky top-0 flex h-dvh w-[216px] shrink-0 flex-col bg-olive-800 text-cream/90 celular:hidden">
        <div className="border-b border-white/10 px-5 py-5">
          <Marca />
        </div>
        <Navegacion sesion={sesion} />
      </aside>
      <BarraCelular sesion={sesion} />
    </>
  );
}

// En celular el rail se reemplaza por una barra fija arriba con el menú. El menú es
// un <dialog> nativo: el navegador se ocupa del foco, de Escape y de bloquear el
// fondo, sin librerías (la POS y los celulares del local son modestos).
function BarraCelular({ sesion }: PropsRail) {
  const menu = useRef<HTMLDialogElement>(null);
  const cerrar = () => menu.current?.close();

  return (
    <>
      <div className="sticky top-0 z-40 hidden h-14 shrink-0 items-center justify-between gap-2 bg-olive-800 px-2 text-cream celular:flex">
        <button
          type="button"
          onClick={() => menu.current?.showModal()}
          aria-label="Abrir menú"
          aria-haspopup="dialog"
          className="grid h-11 w-11 place-items-center rounded-xl"
        >
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <Link href="/admin" className="flex h-11 items-center font-display text-[17px] font-extrabold">
          Verde Oliva
        </Link>
        <Link
          href="/admin/pedidos/nuevo"
          aria-label="Tomar pedido"
          className="grid h-11 w-11 place-items-center rounded-xl"
        >
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
        </Link>
      </div>

      <dialog
        ref={menu}
        data-menu-admin=""
        aria-label="Menú del admin"
        // Tocar fuera del menú (el fondo pertenece al propio <dialog>) lo cierra.
        onClick={(e) => {
          if (e.target === e.currentTarget) cerrar();
        }}
        className="m-0 h-dvh max-h-none w-[280px] max-w-[85vw] bg-olive-800 text-cream/90 backdrop:bg-ink/50"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 py-3 pr-2 pl-5">
            <Marca alNavegar={cerrar} />
            <button
              type="button"
              onClick={cerrar}
              aria-label="Cerrar menú"
              className="grid h-11 w-11 place-items-center rounded-xl"
            >
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <Navegacion sesion={sesion} alNavegar={cerrar} />
        </div>
      </dialog>
    </>
  );
}
