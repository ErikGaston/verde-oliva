import Link from "next/link";
import type { ComponentProps } from "react";
import type { HorarioSemanal } from "@/lib/horarios";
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
  repartoTexto: string;
  tagline: string;
  horarioTexto: string;
  horarioDetalle: string;
  whatsapp: string;
  telefonoDisplay: string;
  horarios: HorarioSemanal;
  cerradoHoy: boolean;
}

const PASOS = [
  { titulo: "Armá tu pedido", detalle: "Elegí del menú y sumá las cantidades que quieras." },
  { titulo: "Envío o retiro", detalle: "Te lo llevamos a tu zona o lo buscás por el local." },
  { titulo: "Lo enviás por WhatsApp", detalle: "Nos llega tu pedido listo. Pagás al recibir." },
] as const;

// Rubros reales (de la propuesta del local); la foto de cada uno va cuando esté.
const RUBROS = ["Lomos", "Pizzas", "Empanadas", "Papas"] as const;

const PAGOS = ["Efectivo", "Transferencia", "Tarjeta"] as const;

export function LandingDesktop({ local }: { local: LandingDesktopLocal }) {
  const waLink = `https://wa.me/${local.whatsapp.replace(/\D/g, "")}`;
  const direccionCompleta = `${local.direccion}, ${local.ciudad}`;
  const mapaEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(
    direccionCompleta,
  )}&z=15&output=embed`;

  return (
    <div className="min-h-dvh bg-cream text-ink">
      {/* Barra superior */}
      <header className="sticky top-0 z-20 border-b border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-olive-800">
              <span className="font-display text-[15px] font-extrabold text-cream">VO</span>
            </div>
            <span className="font-display text-[18px] font-extrabold tracking-tight">
              {local.nombre}
            </span>
          </div>
          <nav className="flex items-center gap-3">
            <EstadoBadge
              variant="menu"
              horarios={local.horarios}
              cerradoHoy={local.cerradoHoy}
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
        <PlaceholderFoto className="min-h-[420px] rounded-3xl" etiqueta="Foto de la comida" />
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
            <div key={rubro} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <PlaceholderFoto className="aspect-[4/3]" />
              <div className="p-4">
                <span className="font-display text-[16px] font-bold">{rubro}</span>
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
                <div className="text-[16px] font-bold">{local.telefonoDisplay}</div>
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
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-cream">
                <span className="font-display text-[15px] font-extrabold text-olive-800">VO</span>
              </div>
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

// Hueco donde va una foto real (todavía no hay): recuadro gris con la seña de que
// ahí va una imagen. Explícito, para no simular con foto AI/stock.
function PlaceholderFoto({
  className = "",
  etiqueta = "Foto",
}: {
  className?: string;
  etiqueta?: string;
}) {
  return (
    <div
      className={`grid place-items-center border border-dashed border-ink/15 bg-ink/5 ${className}`}
      role="img"
      aria-label={`${etiqueta} (pendiente)`}
    >
      <div className="flex flex-col items-center gap-2 text-ink/35">
        <IconCamara className="h-9 w-9" />
        <span className="text-[13px] font-semibold">{etiqueta}</span>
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

function IconCamara(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true" {...props}>
      <path d="M3 8h3l1.5-2h9L18 8h3v11H3z" />
      <circle cx="12" cy="13" r="3.5" />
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
      <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Z" />
    </svg>
  );
}
