import Image from "next/image";
import { Bloque, Esqueleto } from "@/components/esqueleto";
import { LOCAL } from "@/lib/config-local";

const CHIPS = ["w-16", "w-20", "w-24", "w-24", "w-20", "w-28"];
const PRODUCTOS = [0, 1, 2, 3, 4, 5, 6, 7];

/** El menú mientras carga: mismas medidas que `MenuPublico`, para que nada salte. */
export function EsqueletoMenu() {
  return (
    <div className="min-h-dvh bg-cream">
      <header className="border-b border-line bg-cream">
        <div className="mx-auto max-w-md lg:max-w-6xl lg:px-6">
          <div className="flex items-center gap-2.5 px-4 pb-3 pt-4 lg:px-0">
            <Image
              src="/img/logo.png"
              alt=""
              width={40}
              height={40}
              className="h-9 w-9 rounded-full object-cover"
            />
            <div className="leading-tight">
              <div className="font-display text-[16px] font-extrabold tracking-tight text-ink">
                {LOCAL.nombre}
              </div>
              <div className="-mt-0.5 text-[11px] text-muted">
                Casa de comidas · {LOCAL.zona}
              </div>
            </div>
          </div>
          <div className="motion-safe:animate-pulse">
            <div className="px-4 pb-3 lg:hidden">
              <Bloque className="h-[46px] w-full rounded-xl" />
            </div>
            <div className="px-4 pb-3 lg:px-0">
              <Bloque className="h-11 rounded-xl lg:max-w-md" />
            </div>
            <div className="flex gap-2 overflow-hidden px-4 pb-3 lg:px-0">
              {CHIPS.map((ancho, i) => (
                <Bloque key={i} className={`h-[34px] shrink-0 rounded-full ${ancho}`} />
              ))}
            </div>
          </div>
        </div>
      </header>

      <Esqueleto
        etiqueta="Cargando el menú"
        className="mx-auto max-w-md lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8 lg:px-6"
      >
        <div className="px-4 pb-40 pt-2 lg:px-0 lg:pb-16">
          <Bloque className="mb-2 mt-3 h-8 w-32" />
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-4">
            {PRODUCTOS.map((i) => (
              <div
                key={i}
                className="mb-3 flex gap-3 rounded-2xl border border-line bg-surface p-3 shadow-card"
              >
                <div className="flex-1">
                  <Bloque className="h-[22px] w-1/2" />
                  <Bloque className="mt-1.5 h-4 w-4/5" />
                  <Bloque className="mt-3 h-5 w-16" />
                </div>
                <Bloque className="h-20 w-20 shrink-0 rounded-xl" />
              </div>
            ))}
          </div>
        </div>
        <Bloque className="mt-2 hidden h-[260px] rounded-2xl lg:block" />
      </Esqueleto>
    </div>
  );
}
