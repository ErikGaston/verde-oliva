import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";
import type { EstadoAtencion, HorarioSemanal } from "@/lib/horarios";
import { BannerCerrado, EstadoBadge } from "./estado-local";
import { LandingDesktop } from "./landing-desktop";

interface LandingLocal {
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
      <BannerCerrado horarios={local.horarios} cerradoHoy={local.cerradoHoy} inicial={local.estado} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-olive-800 px-5 pb-8 pt-7 text-cream">
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-olive-700/60" />
        <div className="absolute bottom-4 right-8 text-olive-700/50" aria-hidden="true">
          <IconBolsa className="h-24 w-24" />
        </div>
        <div className="relative">
          <div className="mb-6 flex items-center gap-2.5">
            <Link href="/" aria-label="Ir al inicio" className="shrink-0">
              <Image
                src="/img/logo.png"
                alt="Verde Oliva"
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-cover"
              />
            </Link>
            <EstadoBadge
              variant="landing"
              horarios={local.horarios}
              cerradoHoy={local.cerradoHoy}
              inicial={local.estado}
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
                {local.telefonoDisplay} · {local.telefono2Display}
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
      <path d="M19.05 4.91A9.816 9.816 0 0 0 12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21h.004c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01zM12.04 20.15h-.004a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.188 8.188 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.25 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43-.14-.01-.31-.01-.48-.01-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z" />
    </svg>
  );
}
