'use client';

import { useEffect } from 'react';
import { abrirCanal, type EstadoVisor } from '@/lib/mostrador/canal';

/**
 * Al llegar al detalle recién cerrado/editado un pedido (?confirmado=1), avisa al
 * visor del cliente (VO-34) para que muestre "¡Gracias! Pedido #N". No renderiza
 * nada; si no hay visor abierto, el mensaje simplemente no lo escucha nadie.
 */
export function AvisoConfirmado({ numero }: { numero: number }) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // Solo si el ?confirmado=1 sigue en la URL: evita reenviar el "¡Gracias!" al
    // re-montar (F5, atrás/adelante, o cuando cacheComponents revive la página con
    // <Activity>). Después se saca el parámetro para que no vuelva a dispararse.
    const url = new URL(window.location.href);
    if (!url.searchParams.has('confirmado')) return;
    const canal = abrirCanal();
    if (canal) {
      canal.postMessage({ tipo: 'confirmado', numero } satisfies EstadoVisor);
      canal.close();
    }
    url.searchParams.delete('confirmado');
    window.history.replaceState(null, '', url);
  }, [numero]);
  return null;
}
