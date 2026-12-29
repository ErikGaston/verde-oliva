'use client';

import { useState } from 'react';

// Vista e impresión de los tickets del pedido (VO-11). Recibe las dos copias ya
// armadas (texto monoespaciado, ver src/lib/pedidos/ticket.ts) y las muestra en
// una vista previa; "Imprimir" dispara window.print(). Transporte elegido: Opción
// A del spike (HTML + @media print + Chrome --kiosk-printing), que imprime a la
// impresora por defecto del POS. El corte lo da el driver de la térmica. La config
// del hardware y la prueba real son VO-19 (con Gabi).

// El CSS de impresión oculta TODO menos el ticket, para que el papel salga limpio.
const ESTILO_IMPRESION = `
@media print {
  body { visibility: hidden !important; }
  #ticket-print, #ticket-print * { visibility: visible !important; }
  #ticket-print { position: absolute !important; left: 0; top: 0; width: 80mm; }
  .ticket-no-print { display: none !important; }
  @page { margin: 4mm; }
}
`;

export function ImpresionTicket({
  comanda,
  comprobante,
}: {
  comanda: string[];
  comprobante: string[];
}) {
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="flex h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[14px] font-semibold celular:flex-1 celular:justify-center"
      >
        <svg className="h-5 w-5 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6v-8Z" />
        </svg>
        Imprimir
      </button>

      {abierto ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Vista previa del ticket"
        >
          <style>{ESTILO_IMPRESION}</style>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => setAbierto(false)}
            className="ticket-no-print absolute inset-0 bg-ink/40"
          />

          <div className="ticket-no-print relative flex max-h-[92dvh] w-full max-w-sm flex-col rounded-2xl bg-cream shadow-2xl celular:w-[calc(100%-2rem)]">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-display text-[16px] font-extrabold tracking-tight">Imprimir ticket</h2>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                aria-label="Cerrar"
                className="grid h-9 w-9 place-items-center rounded-full text-muted celular:h-11 celular:w-11"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-line/40 p-4">
              <TicketPapel titulo="Comanda · cocina" lineas={comanda} />
              <TicketPapel titulo="Comprobante · cliente" lineas={comprobante} />
            </div>

            <div className="flex gap-2 border-t border-line px-4 py-3">
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="h-12 flex-1 rounded-xl border border-line bg-surface font-display text-[14px] font-bold"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-12 flex-[2] rounded-xl bg-olive-600 font-display text-[15px] font-bold text-cream"
              >
                Imprimir las 2 copias
              </button>
            </div>
          </div>

          {/* Lo único que se imprime: las dos copias, una por página. */}
          <div id="ticket-print" className="sr-only">
            <pre className="whitespace-pre font-mono text-[12px] leading-[1.35] text-black">{comanda.join('\n')}</pre>
            <pre
              className="whitespace-pre font-mono text-[12px] leading-[1.35] text-black"
              style={{ breakBefore: 'page' }}
            >
              {comprobante.join('\n')}
            </pre>
          </div>
        </div>
      ) : null}
    </>
  );
}

// Una "hoja" de ticket en la vista previa (solo pantalla): papel blanco angosto,
// texto monoespaciado, como saldría de la térmica.
function TicketPapel({ titulo, lineas }: { titulo: string; lineas: string[] }) {
  return (
    <div>
      <div className="mb-1.5 text-[12px] font-semibold text-muted">{titulo}</div>
      <pre className="overflow-x-auto rounded-lg bg-white px-3 py-3 font-mono text-[11.5px] leading-[1.4] text-black shadow-card celular:text-[min(11.5px,2.9vw)]">
        {lineas.join('\n')}
      </pre>
    </div>
  );
}
