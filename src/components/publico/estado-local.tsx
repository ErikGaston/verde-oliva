"use client";

import { useRef, useSyncExternalStore } from "react";
import {
  avisoCerrado,
  estadoDeAtencion,
  type EstadoAtencion,
  type HorarioSemanal,
} from "@/lib/horarios";

const sinSuscripcion = () => () => {};

// "Abierto/cerrado" depende de la hora ACTUAL. El servidor lo calcula al armar la página
// (`inicial`), así ya viene en el HTML y nada se corre al hidratar; después el cliente
// lo recalcula con su propio reloj, por si la página quedó guardada. El snapshot se
// cachea por inputs para cumplir el contrato de getSnapshot (mismo objeto si no cambió
// nada).
function useEstadoLocal(
  horarios: HorarioSemanal,
  cerradoHoy: boolean,
  inicial: EstadoAtencion,
): EstadoAtencion {
  const cache = useRef<{ key: string; value: EstadoAtencion } | null>(null);
  const key = `${JSON.stringify(horarios)}|${cerradoHoy}`;
  const snapshotCliente = () => {
    if (!cache.current || cache.current.key !== key) {
      cache.current = {
        key,
        value: estadoDeAtencion(horarios, cerradoHoy, new Date()),
      };
    }
    return cache.current.value;
  };
  return useSyncExternalStore(sinSuscripcion, snapshotCliente, () => inicial);
}

/** Pastilla "Abierto/Cerrado" con el estilo de cada superficie. */
export function EstadoBadge({
  horarios,
  cerradoHoy,
  inicial,
  variant,
}: {
  horarios: HorarioSemanal;
  cerradoHoy: boolean;
  inicial: EstadoAtencion;
  variant: "landing" | "menu";
}) {
  const estado = useEstadoLocal(horarios, cerradoHoy, inicial);

  if (variant === "landing") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[12px] font-semibold text-cream">
        <span className={`h-2 w-2 rounded-full ${estado.abierto ? "bg-olive-300" : "bg-cream/40"}`} />
        {estado.titulo}
      </span>
    );
  }
  return estado.abierto ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-olive-100 px-2.5 py-1 text-[12px] font-semibold text-olive-700">
      <span className="h-2 w-2 rounded-full bg-olive-500" /> Abierto
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-line px-2.5 py-1 text-[12px] font-semibold text-muted">
      <span className="h-2 w-2 rounded-full bg-muted" /> Cerrado
    </span>
  );
}

/** Banner no bloqueante que avisa cuando el local está cerrado. */
export function BannerCerrado({
  horarios,
  cerradoHoy,
  inicial,
}: {
  horarios: HorarioSemanal;
  cerradoHoy: boolean;
  inicial: EstadoAtencion;
}) {
  const estado = useEstadoLocal(horarios, cerradoHoy, inicial);
  const aviso = avisoCerrado(estado);
  if (!aviso) return null;
  return (
    <div className="flex items-center gap-2 border-b border-line bg-amber/20 px-5 py-2.5 text-[13px] font-semibold text-ink">
      <span className="h-2 w-2 shrink-0 rounded-full bg-amber" />
      {aviso}
    </div>
  );
}
