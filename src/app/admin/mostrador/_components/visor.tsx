'use client';

import { useEffect, useRef, useState } from 'react';
import { precioCorto } from '@/lib/dinero';
import { abrirCanal, type EstadoVisor } from '@/lib/mostrador/canal';
import type { SlideVisor } from '@/lib/mostrador/carrusel';

// Sin latido por este tiempo estando "armando": la pantalla de carga se cerró →
// volver a idle para no dejar congelado el pedido de alguien que ya se fue.
const SIN_SENAL_MS = 8000;
// Cuánto queda "¡Gracias!" antes de volver solo a idle.
const GRACIAS_MS = 6000;
// Cuánto dura cada slide del carrusel idle (QR más largo que un rubro).
const QR_MS = 15000;
const CARTA_MS = 9000;

const DESTACADOS = ['Lomos', 'Pizzas', 'Empanadas', 'Papas'];

export function Visor({
  nombre,
  whatsappDisplay,
  qrSvg,
  secuencia,
}: {
  nombre: string;
  whatsappDisplay: string;
  qrSvg: string;
  secuencia: SlideVisor[];
}) {
  const [estado, setEstado] = useState<EstadoVisor>({ tipo: 'idle' });
  const ultimoMsg = useRef<number>(0);

  // Escucha el canal: cada mensaje refresca el estado y marca que hubo señal.
  useEffect(() => {
    const canal = abrirCanal();
    if (!canal) return;
    canal.onmessage = (e: MessageEvent<EstadoVisor>) => {
      ultimoMsg.current = Date.now();
      setEstado(e.data);
    };
    return () => canal.close();
  }, []);

  // Watchdog del latido: si se corta estando "armando", vuelve a idle.
  useEffect(() => {
    if (estado.tipo !== 'armando') return;
    const t = setInterval(() => {
      if (Date.now() - ultimoMsg.current > SIN_SENAL_MS) setEstado({ tipo: 'idle' });
    }, 2000);
    return () => clearInterval(t);
  }, [estado.tipo]);

  // "¡Gracias!" se muestra un rato y vuelve a idle.
  useEffect(() => {
    if (estado.tipo !== 'confirmado') return;
    const t = setTimeout(() => setEstado({ tipo: 'idle' }), GRACIAS_MS);
    return () => clearTimeout(t);
  }, [estado]);

  return (
    <main
      className="fixed inset-0 flex flex-col overflow-hidden text-cream"
      style={{
        background:
          'radial-gradient(130% 100% at 85% 0%, var(--color-olive-700) 0%, var(--color-olive-800) 42%, var(--color-olive-900) 100%)',
      }}
    >
      <div className="absolute left-[clamp(18px,2.6vw,38px)] top-[clamp(14px,2.4vh,26px)] z-10 flex items-center gap-3">
        <span className="grid h-[clamp(34px,3.4vw,46px)] w-[clamp(34px,3.4vw,46px)] place-items-center rounded-full border-2 border-cream font-display text-[clamp(14px,1.5vw,20px)] font-extrabold">
          VO
        </span>
        <span>
          <b className="block font-display text-[clamp(16px,1.7vw,22px)] font-extrabold leading-none">
            {nombre}
          </b>
          <span className="mt-0.5 block text-[clamp(9px,.9vw,12px)] uppercase tracking-[0.22em] text-cream/65">
            Casa de comidas
          </span>
        </span>
      </div>

      {estado.tipo === 'idle' && (
        <Idle
          nombre={nombre}
          whatsappDisplay={whatsappDisplay}
          qrSvg={qrSvg}
          secuencia={secuencia}
        />
      )}
      {estado.tipo === 'armando' && <Armando estado={estado} />}
      {estado.tipo === 'confirmado' && <Gracias numero={estado.numero} />}
    </main>
  );
}

function Idle({
  nombre,
  whatsappDisplay,
  qrSvg,
  secuencia,
}: {
  nombre: string;
  whatsappDisplay: string;
  qrSvg: string;
  secuencia: SlideVisor[];
}) {
  const [indice, setIndice] = useState(0);

  // Rotación del carrusel: cada slide dura según su tipo y avanza al siguiente.
  // Si solo hay QR (base vacía o caída), no rota: queda el QR fijo.
  useEffect(() => {
    if (secuencia.length <= 1) return;
    const actual = secuencia[indice] ?? secuencia[0];
    const ms = actual.tipo === 'qr' ? QR_MS : CARTA_MS;
    const t = setTimeout(() => setIndice((n) => (n + 1) % secuencia.length), ms);
    return () => clearTimeout(t);
  }, [indice, secuencia]);

  const slide = secuencia[indice] ?? { tipo: 'qr' };
  return slide.tipo === 'carta' ? (
    <SlideCarta slide={slide} />
  ) : (
    <SlideQr nombre={nombre} whatsappDisplay={whatsappDisplay} qrSvg={qrSvg} />
  );
}

function SlideCarta({ slide }: { slide: Extract<SlideVisor, { tipo: 'carta' }> }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col px-[clamp(28px,4vw,56px)] pb-[clamp(22px,4vh,56px)] pt-[clamp(84px,12vh,104px)]">
      <div className="mb-[clamp(16px,3vh,26px)] flex items-baseline justify-between gap-4 border-b-2 border-cream/20 pb-[clamp(10px,1.6vh,16px)]">
        <h2 className="font-display text-[clamp(34px,5vw,58px)] font-extrabold leading-none tracking-tight">
          {slide.rubro}
        </h2>
        {slide.totalPaginas > 1 && (
          <span className="shrink-0 text-[clamp(14px,1.5vw,20px)] uppercase tracking-[0.14em] text-cream/55">
            {slide.pagina}/{slide.totalPaginas}
          </span>
        )}
      </div>
      <div className="grid flex-1 grid-cols-2 content-start gap-x-[clamp(28px,4vw,56px)] gap-y-[clamp(6px,1.2vh,12px)]">
        {slide.items.map((it, idx) => (
          <div
            key={`${it.nombre}-${idx}`}
            className="flex items-baseline gap-3 text-[clamp(18px,2.1vw,30px)]"
          >
            <span className="font-medium">{it.nombre}</span>
            <span className="min-w-[1rem] flex-1 translate-y-[-0.3em] border-b-2 border-dotted border-cream/25" />
            <span className="whitespace-nowrap font-display text-[clamp(18px,2.1vw,30px)] font-extrabold text-olive-300">
              {precioCorto(it.precioCentavos)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-[clamp(14px,2vh,22px)] text-center text-[clamp(13px,1.4vw,19px)] text-cream/60">
        Todos los precios en pesos · Consultá por combinaciones
      </div>
    </div>
  );
}

function SlideQr({
  nombre,
  whatsappDisplay,
  qrSvg,
}: {
  nombre: string;
  whatsappDisplay: string;
  qrSvg: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-[clamp(18px,3vh,34px)] px-[4vw] py-[4vh] text-center">
      <div>
        <div className="font-display text-[clamp(44px,8vw,116px)] font-extrabold leading-[.95] tracking-tight">
          {nombre}
        </div>
      </div>
      <div className="font-display text-[clamp(20px,3vw,40px)] font-semibold text-olive-300">
        Recién hecho día y noche
      </div>
      <div className="flex max-w-[min(760px,86vw)] items-center gap-[clamp(16px,2vw,28px)] rounded-[22px] bg-cream p-[clamp(16px,2vw,26px)] text-ink shadow-2xl">
        <div
          className="h-[clamp(120px,13vw,180px)] w-[clamp(120px,13vw,180px)] shrink-0 [&>svg]:h-full [&>svg]:w-full"
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
        <div className="text-left">
          <b className="block font-display text-[clamp(18px,2vw,28px)] font-extrabold leading-tight">
            Pedí la próxima
            <br />
            desde tu casa
          </b>
          <p className="mt-1.5 text-[clamp(12px,1.2vw,16px)] text-muted">
            Escaneá con la cámara y armá tu pedido.
          </p>
          <span className="mt-2.5 inline-flex items-center gap-2 font-bold text-waink text-[clamp(13px,1.3vw,18px)]">
            <i className="inline-block h-[18px] w-[18px] rounded-[5px] bg-wa" />
            WhatsApp {whatsappDisplay}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-[clamp(10px,1.4vw,20px)] text-[clamp(13px,1.4vw,20px)] font-medium text-cream/80">
        {DESTACADOS.map((d) => (
          <span
            key={d}
            className="rounded-full border border-cream/15 bg-cream/10 px-[0.95rem] py-[0.4rem]"
          >
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}

function Armando({ estado }: { estado: Extract<EstadoVisor, { tipo: 'armando' }> }) {
  const { items, subtotalCentavos, envioCentavos, zonaNombre, descuentoCentavos, recargoCentavos, totalCentavos, pago } =
    estado;
  const mostrarVuelto = pago?.vueltoCentavos != null;
  // Mantener a la vista el último ítem agregado (lo que el cliente acaba de pedir).
  const listaRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = listaRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items]);
  return (
    <div className="flex min-h-0 flex-1 gap-[clamp(16px,2vw,34px)] px-[clamp(22px,3vw,44px)] pb-[clamp(22px,3vh,40px)] pt-[clamp(70px,10vh,96px)]">
      <section className="flex min-h-0 min-w-0 flex-[1.25] flex-col">
        <h2 className="mb-[clamp(8px,1.4vh,16px)] font-display text-[clamp(18px,2vw,30px)] font-extrabold text-cream/90">
          Tu pedido
        </h2>
        <div ref={listaRef} className="no-sb flex min-h-0 flex-1 flex-col gap-[clamp(4px,.8vh,10px)] overflow-y-auto">
          {items.map((i, idx) => (
            <div
              key={`${i.nombre}-${idx}`}
              className="grid grid-cols-[auto_1fr_auto] items-center gap-[clamp(10px,1.4vw,20px)] border-b border-cream/10 px-[clamp(6px,.8vw,12px)] py-[clamp(8px,1.4vh,16px)]"
            >
              <span className="min-w-[clamp(40px,4vw,56px)] rounded-xl bg-olive-600 px-1.5 py-0.5 text-center font-display text-[clamp(18px,2.1vw,30px)] font-extrabold">
                {i.cantidad}
              </span>
              <span className="truncate text-[clamp(16px,1.9vw,27px)] font-medium">
                {i.nombre}
                {i.adicionales.length > 0 && (
                  <small className="block text-[clamp(11px,1.1vw,15px)] font-normal text-cream/55">
                    + {i.adicionales.join(' · ')}
                  </small>
                )}
              </span>
              <span className="whitespace-nowrap font-display text-[clamp(16px,1.8vw,26px)] font-bold">
                {precioCorto(i.subtotalCentavos)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="ml-auto flex max-w-[420px] flex-[.85] flex-col justify-end rounded-[22px] border border-cream/15 bg-black/20 p-[clamp(16px,2vw,30px)]">
        <Row label="Subtotal" valor={precioCorto(subtotalCentavos)} />
        {envioCentavos > 0 && (
          <Row label={`Envío${zonaNombre ? ` · ${zonaNombre}` : ''}`} valor={precioCorto(envioCentavos)} />
        )}
        {descuentoCentavos > 0 && <Row label="Descuento" valor={`− ${precioCorto(descuentoCentavos)}`} />}
        {recargoCentavos > 0 && <Row label="Recargo" valor={`+ ${precioCorto(recargoCentavos)}`} />}
        <div className="mt-[clamp(10px,1.6vh,18px)] border-t-2 border-cream/20 pt-[clamp(10px,1.6vh,18px)]">
          <div className="text-[clamp(13px,1.3vw,17px)] uppercase tracking-[0.2em] text-cream/70">Total</div>
          <div className="font-display text-[clamp(44px,6vw,92px)] font-extrabold leading-[.95]">
            {precioCorto(totalCentavos)}
          </div>
        </div>
        {mostrarVuelto && pago && (
          <div className="mt-[clamp(10px,1.6vh,18px)] rounded-2xl border border-accent/45 bg-accent/15 p-[clamp(10px,1.3vw,16px)]">
            {pago.pagaConCentavos != null && (
              <Row label="Paga con" valor={precioCorto(pago.pagaConCentavos)} claro />
            )}
            <div className="flex items-baseline justify-between py-1">
              <span className="text-[clamp(14px,1.5vw,20px)] text-cream/85">Su vuelto</span>
              <b className="font-display text-[clamp(20px,2.2vw,32px)] font-extrabold text-accent">
                {precioCorto(pago.vueltoCentavos ?? 0)}
              </b>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Row({ label, valor, claro = false }: { label: string; valor: string; claro?: boolean }) {
  return (
    <div className="flex items-baseline justify-between py-[0.35rem] text-[clamp(14px,1.5vw,20px)]">
      <span className={claro ? 'text-cream' : 'text-cream/80'}>{label}</span>
      <span className={claro ? 'text-cream' : 'text-cream/80'}>{valor}</span>
    </div>
  );
}

function Gracias({ numero }: { numero: number }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-[clamp(14px,2.4vh,28px)] text-center">
      <div
        className="grid h-[clamp(96px,11vw,150px)] w-[clamp(96px,11vw,150px)] place-items-center rounded-full bg-olive-500"
        style={{ boxShadow: '0 0 0 clamp(10px,1.4vw,20px) rgba(111,138,67,.25)' }}
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-[52%] w-[52%]">
          <path d="M4 12.5l5 5L20 6.5" stroke="#faf7f0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h1 className="font-display text-[clamp(46px,8vw,120px)] font-extrabold leading-[.95]">¡Gracias!</h1>
      <div className="font-display text-[clamp(24px,3.4vw,52px)] font-semibold text-olive-300">
        Pedido #{numero}
      </div>
      <p className="text-[clamp(14px,1.5vw,22px)] text-cream/70">¡Gracias por tu compra!</p>
    </div>
  );
}
