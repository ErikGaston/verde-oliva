'use client';

import { useEffect, useRef } from 'react';
import { abrirCanal, sonIgualesEstados, type EstadoVisor } from './canal';

// Cada cuánto se reenvía el estado actual. El visor lo usa de latido: si deja de
// llegar, asume que la pantalla de carga se cerró y vuelve a idle.
const LATIDO_MS = 3000;

/**
 * Publica el estado del visor en el canal del mostrador. Reenvía en cada cambio y
 * manda un latido periódico; al desmontar (p. ej. al cerrar el pedido y navegar al
 * detalle) avisa idle. Si no hay navegador/canal, no hace nada.
 */
export function useEmisorVisor(estado: EstadoVisor): void {
  const canalRef = useRef<BroadcastChannel | null>(null);
  const ultimoRef = useRef<EstadoVisor | null>(null);
  // Mantiene el estado actual accesible desde el intervalo del latido. Se actualiza
  // dentro del effect de abajo, nunca en render.
  const estadoRef = useRef<EstadoVisor>(estado);

  // Abre el canal una vez y late mientras la pantalla esté montada.
  useEffect(() => {
    const canal = abrirCanal();
    canalRef.current = canal;
    if (!canal) return;
    // El latido solo mantiene vivo un pedido en curso. En idle no late: así una 2ª
    // pantalla de carga con el carrito vacío no le pisa el pedido a la que trabaja.
    const latido = setInterval(() => {
      if (estadoRef.current.tipo !== 'idle') canal.postMessage(estadoRef.current);
    }, LATIDO_MS);
    return () => {
      clearInterval(latido);
      canal.postMessage({ tipo: 'idle' } satisfies EstadoVisor);
      canal.close();
      canalRef.current = null;
      // Al re-montarse (Activity / Strict Mode) hay que volver a publicar enseguida.
      ultimoRef.current = null;
    };
  }, []);

  // Publica cada vez que el estado cambia de verdad (evita reenvíos idénticos).
  useEffect(() => {
    estadoRef.current = estado;
    const canal = canalRef.current;
    if (!canal) return;
    if (ultimoRef.current && sonIgualesEstados(ultimoRef.current, estado)) return;
    ultimoRef.current = estado;
    canal.postMessage(estado);
  }, [estado]);
}
