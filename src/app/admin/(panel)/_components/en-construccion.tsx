// Placeholder de las pantallas del admin todavía no construidas. Deja la
// navegación del shell (VO-4) funcional; cada ticket reemplaza su placeholder.
export function EnConstruccion({ titulo, ticket }: { titulo: string; ticket: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-7 text-center">
      <div className="font-display text-[22px] font-extrabold tracking-tight">{titulo}</div>
      <p className="text-[14px] text-muted">En construcción · se arma en {ticket}.</p>
    </div>
  );
}
