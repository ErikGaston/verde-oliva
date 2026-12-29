'use client';

/**
 * Abre el visor al cliente (VO-34) en una ventana aparte, que el operador arrastra
 * a la 2ª pantalla de la POS y deja ahí. El nombre fijo reusa la misma ventana en
 * clicks siguientes en vez de abrir una nueva.
 */
export function BotonVisor() {
  return (
    <button
      type="button"
      onClick={() =>
        // Popup (sin barra de direcciones) para arrastrar a la 2ª pantalla: evita
        // dejar la sesión del admin a mano del cliente. Conviene ponerla pantalla
        // completa (F11) una vez ubicada.
        window.open('/admin/mostrador', 'visorCliente', 'popup,width=1280,height=720')
      }
      className="flex h-14 items-center gap-2.5 rounded-2xl border border-line bg-surface px-6 font-display text-[17px] font-bold text-olive-700 active:scale-[.99] hover:border-olive-300 celular:justify-center"
    >
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <rect x="2" y="4" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 18v3" />
      </svg>
      Abrir visor al cliente
    </button>
  );
}
