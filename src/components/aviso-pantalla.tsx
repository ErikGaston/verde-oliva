import type { ReactNode } from 'react';

// Mensaje a pantalla completa: lo comparten las pantallas de error y de "no existe".
export function AvisoPantalla({
  titulo,
  children,
  acciones,
}: {
  titulo: string;
  children: ReactNode;
  acciones: ReactNode;
}) {
  return (
    <div className="flex min-h-[70dvh] flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-ink">
      <h1 className="font-display text-[26px] font-extrabold tracking-tight">{titulo}</h1>
      <div className="max-w-md text-[15px] text-muted">{children}</div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">{acciones}</div>
    </div>
  );
}

export const botonPrincipal =
  'inline-flex h-12 items-center justify-center rounded-xl bg-olive-600 px-6 font-display text-[15px] font-bold text-cream disabled:opacity-60';
export const botonSecundario =
  'inline-flex h-12 items-center justify-center rounded-xl border border-line bg-surface px-6 text-[15px] font-semibold text-ink';
