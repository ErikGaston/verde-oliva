'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { NovedadesPedidos } from '@/lib/db/pedidos';
import { hayPedidoNuevo } from '@/lib/pedidos/aviso';
import { sonarSiEstaActivo } from './aviso-sonoro';

const CADA_MS = 15_000;

/**
 * Mantiene la cola al día (VO-32): cada 15 segundos pregunta si cambió algo y solo en
 * ese caso vuelve a pedir la lista. Si entró un pedido que no está en pantalla, suena
 * el aviso. Devuelve false cuando no pudo consultar, para avisar que la lista puede
 * estar desactualizada.
 */
export function useColaAlDia(ids: readonly number[], firma: string): boolean {
  const router = useRouter();
  const [conectado, setConectado] = useState(true);

  useEffect(() => {
    let vigente = true;

    async function revisar() {
      try {
        const respuesta = await fetch('/admin/pedidos/novedades', { cache: 'no-store' });
        // Con la sesión vencida, el proxy redirige al login: tampoco hay novedades.
        if (!respuesta.ok || respuesta.redirected) throw new Error('Sin novedades');
        const novedades = (await respuesta.json()) as NovedadesPedidos;
        if (!vigente) return;
        setConectado(true);
        if (novedades.firma === firma) return;
        if (novedades.ultimoId !== null && hayPedidoNuevo(ids, [novedades.ultimoId])) {
          sonarSiEstaActivo();
        }
        router.refresh();
      } catch {
        if (vigente) setConectado(false);
      }
    }

    function alVolver() {
      if (document.visibilityState === 'visible') void revisar();
    }

    // Sigue consultando con la pestaña en segundo plano: ahí es cuando el aviso sirve.
    const intervalo = setInterval(() => void revisar(), CADA_MS);
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      vigente = false;
      clearInterval(intervalo);
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [ids, firma, router]);

  return conectado;
}
