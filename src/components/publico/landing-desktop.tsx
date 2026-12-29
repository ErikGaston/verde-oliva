import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";
import type { EstadoAtencion, HorarioSemanal } from "@/lib/horarios";
import { EstadoBadge } from "./estado-local";

// Layout DESKTOP de la landing (progressive enhancement desde `lg`). La versión
// mobile (landing.tsx) no cambia. Mismo contenido, reacomodado y ampliado: hero
// ancho, "cómo pedir" en 3 columnas, vistazo al menú, "el local" con mapa real
// embebido, franja de pagos y footer con NAP. Las fotos reales todavía no están
// (las trae Gabi): van como placeholder gris que marca dónde va cada foto.

export interface LandingDesktopLocal {
  nombre: string;
  zona: string;
  ciudad: string;
  direccion: string;
  mapaUrl: string;
  mapaCoords: string;
  repartoTexto: string;
  tagline: string;
  horarioTexto: string;
  horarioDetalle: string;
  whatsapp: string;
  telefonoDisplay: string;
  telefono2Display: string;
  horarios: HorarioSemanal;
  cerradoHoy: boolean;
  // Abierto o cerrado al armar la página.
  estado: EstadoAtencion;
}

const PASOS = [
  { titulo: "Armá tu pedido", detalle: "Elegí del menú y sumá las cantidades que quieras." },
  { titulo: "Envío o retiro", detalle: "Te lo llevamos a tu zona o lo buscás por el local." },
  { titulo: "Lo enviás por WhatsApp", detalle: "Nos llega tu pedido listo. Pagás al recibir." },
] as const;

// Rubros reales del local. Las fotos son de PRUEBA (TheMealDB, libres) hasta que
// Gabi mande las reales del local.
const RUBROS = [
  { nombre: "Lomos", img: "/img/lomos.jpg" },
  { nombre: "Pizzas", img: "/img/pizzas.jpg" },
  { nombre: "Empanadas", img: "/img/empanadas.jpg" },
  { nombre: "Papas", img: "/img/papas.jpg" },
] as const;

const PAGOS = ["Efectivo", "Transferencia", "Tarjeta"] as const;

export function LandingDesktop({ local }: { local: LandingDesktopLocal }) {
  const waLink = `https://wa.me/${local.whatsapp.replace(/\D/g, "")}`;
  const direccionCompleta = `${local.direccion}, ${local.ciudad}`;
  // Embed por coordenadas exactas (no por texto): el pin cae en el local, no a
  // nivel barrio. z=17 para ver la cuadra.
  const mapaEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(
    local.mapaCoords,
  )}&z=17&output=embed`;

  return (
    <div className="min-h-dvh bg-cream text-ink">
      {/* Barra superior */}
      <header className="sticky top-0 z-20 border-b border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <Link href="/" aria-label="Ir al inicio" className="flex items-center gap-2.5">
            <Image
              src="/img/logo.png"
              alt="Verde Oliva"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full object-cover"
            />
            <span className="font-display text-[18px] font-extrabold tracking-tight">
              {local.nombre}
            </span>
          </Link>
          <nav className="flex items-center gap-3">
            <EstadoBadge
              variant="menu"
              horarios={local.horarios}
              cerradoHoy={local.cerradoHoy}
              inicial={local.estado}
            />
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 items-center gap-2 rounded-full border border-line px-4 text-[14px] font-semibold text-ink transition hover:bg-surface"
            >
              <IconWhatsApp className="h-4 w-4 text-olive-600" />
              {local.telefonoDisplay}
            </a>
            <Link
              href="/menu"
              className="flex h-10 items-center rounded-full bg-olive-700 px-5 text-[14px] font-bold text-cream transition hover:bg-olive-800"
            >
              Ver el menú
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl grid-cols-2 items-stretch gap-6 px-8 py-10">
        <div className="flex flex-col justify-center rounded-3xl bg-olive-800 p-10 text-cream">
          <EstadoBadge
            variant="landing"
            horarios={local.horarios}
            cerradoHoy={local.cerradoHoy}
            inicial={local.estado}
          />
          <h1 className="mt-5 font-display text-[56px] font-extrabold leading-[1.02] tracking-tight">
            {local.nombre}
          </h1>
          <p className="mt-4 max-w-md text-[18px] leading-snug text-cream/80">
            {local.tagline}
          </p>
          <div className="mt-8 flex items-center gap-3">
            <Link
              href="/menu"
              className="flex h-14 items-center gap-2 rounded-2xl bg-cream px-7 font-display text-[17px] font-bold text-olive-800 transition active:scale-[.99]"
            >
              Ver el menú
              <IconFlecha className="h-5 w-5" />
            </Link>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-14 items-center gap-2 rounded-2xl border border-cream/30 px-6 font-display text-[16px] font-bold text-cream transition hover:bg-cream/10"
            >
              <IconWhatsApp className="h-5 w-5" />
              WhatsApp
            </a>
          </div>
          <p className="mt-6 text-[13px] text-cream/60">Pagás al recibir, sin pago online.</p>
        </div>
        <div className="relative min-h-[520px] overflow-hidden rounded-3xl bg-olive-800">
          <Image
            src="/img/hero.jpg"
            alt="Lomos con papas de Verde Oliva"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-top"
            priority
          />
        </div>
      </section>

      {/* Cómo pedir */}
      <section className="mx-auto max-w-6xl px-8 py-6">
        <h2 className="font-display text-[26px] font-extrabold tracking-tight">Cómo pedir</h2>
        <div className="mt-6 grid grid-cols-3 gap-5">
          {PASOS.map((paso, i) => (
            <div key={paso.titulo} className="rounded-2xl border border-line bg-surface p-7">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-olive-100 font-display text-[20px] font-extrabold text-olive-700">
                {i + 1}
              </span>
              <h3 className="mt-5 font-display text-[18px] font-bold">{paso.titulo}</h3>
              <p className="mt-1.5 text-[14.5px] leading-snug text-muted">{paso.detalle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Un vistazo al menú */}
      <section className="mx-auto max-w-6xl px-8 py-8">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-[26px] font-extrabold tracking-tight">
            Un vistazo al menú
          </h2>
          <Link
            href="/menu"
            className="flex items-center gap-1.5 text-[15px] font-bold text-olive-700 hover:text-olive-800"
          >
            Ver el menú completo
            <IconFlecha className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-4 gap-5">
          {RUBROS.map((rubro) => (
            <div key={rubro.nombre} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="relative aspect-[4/3]">
                <Image
                  src={rubro.img}
                  alt={rubro.nombre}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-4">
                <span className="font-display text-[16px] font-bold">{rubro.nombre}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* El local */}
      <section className="mx-auto max-w-6xl px-8 py-8">
        <h2 className="font-display text-[26px] font-extrabold tracking-tight">El local</h2>
        <div className="mt-6 grid grid-cols-[1.1fr_1fr] gap-6">
          <div className="min-h-[340px] overflow-hidden rounded-3xl border border-line bg-surface">
            <iframe
              title={`Mapa de ${local.nombre}`}
              src={mapaEmbed}
              className="h-full min-h-[340px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="flex flex-col gap-4">
            <InfoLocal icono={<IconPin className="h-6 w-6 shrink-0 text-olive-600" />} titulo={direccionCompleta} detalle={local.repartoTexto}>
              <a
                href={local.mapaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-bold text-olive-700 hover:text-olive-800"
              >
                Cómo llegar
                <IconFlecha className="h-4 w-4" />
              </a>
            </InfoLocal>
            <InfoLocal icono={<IconReloj className="h-6 w-6 shrink-0 text-olive-600" />} titulo={local.horarioTexto} detalle={local.horarioDetalle} />
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-5 transition hover:border-olive-300"
            >
              <IconWhatsApp className="h-6 w-6 shrink-0 text-olive-600" />
              <div>
                <div className="text-[16px] font-bold">
                  {local.telefonoDisplay} · {local.telefono2Display}
                </div>
                <div className="text-[13px] text-muted">Pedidos por WhatsApp</div>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Medios de pago */}
      <section className="mx-auto max-w-6xl px-8 py-8">
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl border border-line bg-surface px-8 py-6">
          <span className="font-display text-[15px] font-bold">Pagás al recibir:</span>
          {PAGOS.map((p) => (
            <span key={p} className="flex items-center gap-2 text-[15px] font-semibold text-muted">
              <span className="h-2 w-2 rounded-full bg-olive-500" />
              {p}
            </span>
          ))}
          <span className="text-[14px] text-muted">· Sin pago online</span>
        </div>
      </section>

      {/* Footer con NAP */}
      <footer className="mt-4 border-t border-line bg-olive-800 text-cream">
        <div className="mx-auto grid max-w-6xl grid-cols-[1.4fr_1fr_1fr] gap-8 px-8 py-12">
          <div>
            <div className="flex items-center gap-2.5">
              <Image
                src="/img/logo.png"
                alt="Verde Oliva"
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-cover"
              />
              <span className="font-display text-[18px] font-extrabold">{local.nombre}</span>
            </div>
            <p className="mt-4 max-w-xs text-[14px] leading-snug text-cream/70">{local.tagline}</p>
          </div>
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-wide text-cream/50">Dónde estamos</h3>
            <p className="mt-3 text-[14.5px] text-cream/90">{direccionCompleta}</p>
            <a href={local.mapaUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[14px] font-semibold text-cream underline-offset-4 hover:underline">
              Cómo llegar
            </a>
          </div>
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-wide text-cream/50">Pedidos</h3>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="mt-3 block text-[14.5px] font-semibold text-cream">
              {local.telefonoDisplay} · WhatsApp
            </a>
            <span className="mt-1 block text-[14px] text-cream/80">{local.telefono2Display}</span>
            <p className="mt-2 text-[14px] text-cream/70">{local.horarioTexto}</p>
            <Link href="/menu" className="mt-3 inline-block text-[14px] font-semibold text-cream underline-offset-4 hover:underline">
              Ver el menú
            </Link>
          </div>
        </div>
        <div className="border-t border-cream/10 py-5 text-center text-[13px] text-cream/50">
          {local.nombre} · {local.ciudad} · Pagás al recibir, sin pago online
        </div>
      </footer>
    </div>
  );
}

function InfoLocal({
  icono,
  titulo,
  detalle,
  children,
}: {
  icono: React.ReactNode;
  titulo: string;
  detalle: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-start gap-3">
        {icono}
        <div>
          <div className="text-[16px] font-bold">{titulo}</div>
          <div className="text-[13px] text-muted">{detalle}</div>
          {children}
        </div>
      </div>
    </div>
  );
}

type IconProps = ComponentProps<"svg">;

function IconFlecha(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden="true" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function IconPin(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" {...props}>
      <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function IconReloj(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function IconWhatsApp(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M19.05 4.91A9.816 9.816 0 0 0 12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21h.004c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01zM12.04 20.15h-.004a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.188 8.188 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.25 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43-.14-.01-.31-.01-.48-.01-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z" />
    </svg>
  );
}
