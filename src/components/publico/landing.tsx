import Link from "next/link";
import type { ComponentProps } from "react";
import type { HorarioSemanal } from "@/lib/horarios";
import { BannerCerrado, EstadoBadge } from "./estado-local";
import { LandingDesktop } from "./landing-desktop";

interface LandingLocal {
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
  {
    titulo: "Armá tu pedido",
    detalle: "Elegí del menú y sumá cantidades.",
  },
  {
    titulo: "Envío o retiro",
    detalle: "Te lo llevamos o lo buscás por el local.",
  },
  {
    titulo: "Lo enviás por WhatsApp",
    detalle: "Nos llega tu pedido listo. Pagás al recibir.",
  },
] as const;

export default function Landing({ local }: { local: LandingLocal }) {
  const waLink = `https://wa.me/${local.whatsapp.replace(/\D/g, "")}`;

  return (
    <>
      {/* MÓVIL — diseño aprobado, no cambia (se oculta desde lg). */}
      <div className="mx-auto min-h-dvh max-w-md bg-cream lg:hidden">
      {/* Aviso de cerrado (no bloquea: se puede seguir viendo el menú y pedir). */}
      <BannerCerrado horarios={local.horarios} cerradoHoy={local.cerradoHoy} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-olive-800 px-5 pb-8 pt-7 text-cream">
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-olive-700/60" />
        <div className="absolute bottom-4 right-8 text-olive-700/50" aria-hidden="true">
          <IconBolsa className="h-24 w-24" />
        </div>
        <div className="relative">
          <div className="mb-6 flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-cream">
              <span className="font-display font-extrabold text-olive-800">VO</span>
            </div>
            <EstadoBadge
              variant="landing"
              horarios={local.horarios}
              cerradoHoy={local.cerradoHoy}
            />
          </div>
          <h1 className="font-display text-[40px] font-extrabold leading-[1.02] tracking-tight">
            {local.nombre}
          </h1>
          <p className="mt-2 text-[15px] leading-snug text-cream/80">
            {local.tagline}
          </p>
          <Link
            href="/menu"
            className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-cream font-display text-[17px] font-bold text-olive-800 transition active:scale-[.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream focus-visible:ring-offset-2 focus-visible:ring-offset-olive-800"
          >
            Ver el menú
            <IconFlecha className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Cómo pedir */}
      <section className="px-5 pt-6">
        <h2 className="mb-3 font-display text-[20px] font-extrabold tracking-tight text-ink">
          Cómo pedir
        </h2>
        <ol className="space-y-2.5">
          {PASOS.map((paso, i) => (
            <li
              key={paso.titulo}
              className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-3.5"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-olive-100 font-display font-extrabold text-olive-700">
                {i + 1}
              </span>
              <div>
                <div className="text-[14.5px] font-semibold text-ink">
                  {paso.titulo}
                </div>
                <p className="text-[13px] leading-snug text-muted">
                  {paso.detalle}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* El local */}
      <section className="px-5 pb-6 pt-6">
        <h2 className="mb-3 font-display text-[20px] font-extrabold tracking-tight text-ink">
          El local
        </h2>
        <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
          <DatoLocal
            icono={<IconPin className="h-5 w-5 shrink-0 text-olive-600" />}
            titulo={`${local.zona}, ${local.ciudad}`}
            detalle={local.repartoTexto}
          />
          <DatoLocal
            icono={<IconReloj className="h-5 w-5 shrink-0 text-olive-600" />}
            titulo={local.horarioTexto}
            detalle={local.horarioDetalle}
          />
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-500"
          >
            <IconWhatsApp className="h-5 w-5 shrink-0 text-olive-600" />
            <div>
              <div className="text-[14px] font-semibold text-ink">
                {local.telefonoDisplay}
              </div>
              <div className="text-[12.5px] text-muted">Pedidos por WhatsApp</div>
            </div>
          </a>
        </div>
        <p className="mt-5 text-center text-[12px] text-muted">
          {local.nombre} · Pagás al recibir, sin pago online
        </p>
      </section>
      </div>

      {/* DESKTOP — progressive enhancement desde lg (la móvil de arriba no cambia). */}
      <div className="hidden lg:block">
        <LandingDesktop local={local} />
      </div>
    </>
  );
}

function DatoLocal({
  icono,
  titulo,
  detalle,
}: {
  icono: React.ReactNode;
  titulo: string;
  detalle: string;
}) {
  return (
    <div className="flex items-center gap-3 p-3.5">
      {icono}
      <div>
        <div className="text-[14px] font-semibold text-ink">{titulo}</div>
        <div className="text-[12.5px] text-muted">{detalle}</div>
      </div>
    </div>
  );
}

type IconProps = ComponentProps<"svg">;

function IconFlecha(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      aria-hidden="true"
      {...props}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function IconBolsa(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      aria-hidden="true"
      {...props}
    >
      <path d="M4 7h16M6 7l1 13h10l1-13M9 7V5a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function IconPin(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      aria-hidden="true"
      {...props}
    >
      <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function IconReloj(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      aria-hidden="true"
      {...props}
    >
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
