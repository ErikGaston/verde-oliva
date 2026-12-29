'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { hayPedidoNuevo } from '@/lib/pedidos/aviso';

const CLAVE = 'vo-aviso-sonoro';
const EVENTO = 'vo-aviso-sonoro-cambio';

// Preferencia por terminal POS, guardada en el navegador. El estado deriva de
// localStorage vía useSyncExternalStore (snapshot de servidor = false, sin
// mismatch de hidratación) en vez de un useState + effect. El evento 'storage'
// mantiene en sincronía dos pestañas del mismo POS; EVENTO refresca la propia.
function leer(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(CLAVE) === '1';
}

function suscribir(cb: () => void): () => void {
  window.addEventListener('storage', cb);
  window.addEventListener(EVENTO, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(EVENTO, cb);
  };
}

function useActivo(): boolean {
  return useSyncExternalStore(suscribir, leer, () => false);
}

// Un AudioContext único, reusado entre bips. Los navegadores exigen un gesto
// del usuario para arrancarlo: se crea/resume al tocar el toggle, y después
// queda disponible para sonar solo cuando entra un pedido.
let ctx: AudioContext | null = null;

function obtenerCtx(): AudioContext | null {
  if (typeof window === 'undefined' || !window.AudioContext) return null;
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

// Dos pulsos cortos, como una campanita de mostrador. Sin archivo de audio.
function sonar(): void {
  const c = obtenerCtx();
  if (!c) return;
  const ahora = c.currentTime;
  for (const [i, freq] of [880, 1320].entries()) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    const t = ahora + i * 0.16;
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }
}

export function AvisoSonoro({ ids }: { ids: readonly number[] }) {
  const activo = useActivo();
  const idsPrevios = useRef<readonly number[]>(ids);

  // Suena cuando entra un pedido nuevo a la cola (un id que no estaba). No toca
  // estado de React, así que no dispara renders en cascada.
  useEffect(() => {
    if (activo && hayPedidoNuevo(idsPrevios.current, ids)) sonar();
    idsPrevios.current = ids;
  }, [ids, activo]);

  function alternar(): void {
    const nuevo = !leer();
    localStorage.setItem(CLAVE, nuevo ? '1' : '0');
    window.dispatchEvent(new Event(EVENTO));
    // El click es el gesto que habilita el audio; al activar, un bip de prueba
    // confirma que suena y a qué volumen.
    if (nuevo) sonar();
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={activo}
      title={
        activo
          ? 'Aviso sonoro activado — suena cuando entra un pedido nuevo. Tocá para silenciar.'
          : 'Activar aviso sonoro de pedidos nuevos'
      }
      className={`flex h-12 items-center gap-2 rounded-xl border px-4 font-display text-[15px] font-bold transition-colors celular:justify-center celular:px-2 celular:whitespace-nowrap ${
        activo
          ? 'border-olive-600 bg-olive-600 text-cream'
          : 'border-line bg-surface text-muted'
      }`}
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        {activo ? (
          <>
            <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
            <path d="M10.5 20a2 2 0 0 0 3 0" />
          </>
        ) : (
          <>
            <path d="M6 9a6 6 0 0 1 9.3-5" />
            <path d="M18 12c0 4 2 5 2 5H8" />
            <path d="M10.5 20a2 2 0 0 0 3 0" />
            <path d="M3 3l18 18" />
          </>
        )}
      </svg>
      {activo ? 'Aviso: on' : 'Aviso: off'}
    </button>
  );
}
