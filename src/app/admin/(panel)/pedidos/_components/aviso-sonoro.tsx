'use client';

import { useSyncExternalStore } from 'react';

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

// Un AudioContext único, reusado entre bips. Los navegadores lo dejan suspendido hasta
// que alguien toca la página: después de recargar, el aviso puede estar activado y no
// sonar. Por eso se sigue su estado y el botón lo dice, en vez de fallar callado.
let ctx: AudioContext | null = null;

function obtenerCtx(): AudioContext | null {
  if (typeof window === 'undefined' || !window.AudioContext) return null;
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function suscribirAudio(cb: () => void): () => void {
  const c = obtenerCtx();
  if (!c) return () => {};
  // Cualquier toque en la página alcanza para habilitarlo.
  const habilitar = () => {
    if (c.state === 'suspended') void c.resume();
  };
  c.addEventListener('statechange', cb);
  window.addEventListener('pointerdown', habilitar);
  return () => {
    c.removeEventListener('statechange', cb);
    window.removeEventListener('pointerdown', habilitar);
  };
}

function useAudioListo(): boolean {
  return useSyncExternalStore(
    suscribirAudio,
    () => ctx?.state === 'running',
    () => true,
  );
}

// Dos pulsos cortos, como una campanita de mostrador. Sin archivo de audio.
function sonar(c: AudioContext): void {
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

/** Suena si el operador dejó el aviso activado en esta terminal. Lo llama la cola. */
export function sonarSiEstaActivo(): void {
  const c = obtenerCtx();
  if (c?.state === 'running' && leer()) sonar(c);
}

export function AvisoSonoro() {
  const activo = useActivo();
  const audioListo = useAudioListo();
  const faltaTocar = activo && !audioListo;

  function alternar(): void {
    // Activado pero sin permiso para sonar: este toque lo habilita, no lo apaga.
    const nuevo = faltaTocar || !leer();
    localStorage.setItem(CLAVE, nuevo ? '1' : '0');
    window.dispatchEvent(new Event(EVENTO));
    // El click es el gesto que habilita el audio; al activar, un bip de prueba
    // confirma que suena y a qué volumen.
    const c = nuevo ? obtenerCtx() : null;
    if (c) void c.resume().then(() => sonar(c));
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={activo}
      title={
        faltaTocar
          ? 'El navegador no deja sonar hasta que toques la pantalla. Tocá para habilitarlo.'
          : activo
            ? 'Aviso sonoro activado — suena cuando entra un pedido nuevo. Tocá para silenciar.'
            : 'Activar aviso sonoro de pedidos nuevos'
      }
      className={`flex h-12 items-center gap-2 rounded-xl border px-4 font-display text-[15px] font-bold transition-colors celular:justify-center celular:px-2 celular:whitespace-nowrap ${
        faltaTocar
          ? 'border-amber bg-amber/10 text-amber'
          : activo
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
      {faltaTocar ? 'Tocá para que suene' : activo ? 'Aviso: on' : 'Aviso: off'}
    </button>
  );
}
