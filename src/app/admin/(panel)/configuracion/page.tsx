import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { auth } from '@/auth';
import { obtenerConfiguracion } from '@/lib/db/configuracion';
import { horariosComoLista } from '@/lib/horarios';
import { PanelConfiguracion } from './_components/panel-configuracion';

export const metadata: Metadata = { title: 'Configuración · Verde Oliva' };

export default function ConfiguracionPage() {
  return (
    <>
      <header className="px-7 pb-4 pt-6 celular:px-4 celular:pb-3 celular:pt-4">
        <h1 className="font-display text-[26px] font-extrabold tracking-tight">Configuración del local</h1>
        <p className="text-[14px] text-muted">
          Nombre, WhatsApp, mínimo de pedido, horarios y estado de hoy.
        </p>
      </header>
      <Suspense
        fallback={
          <div className="grid flex-1 place-items-center text-[14px] text-muted">
            Cargando configuración…
          </div>
        }
      >
        <ContenidoConfiguracion />
      </Suspense>
    </>
  );
}

async function ContenidoConfiguracion() {
  await connection();
  // La configuración es solo del administrador (decisión D2).
  const session = await auth();
  if (session?.user?.rol !== 'admin') redirect('/admin');

  const { guardadaEn, horarios, ...config } = await obtenerConfiguracion();
  // "Cerrado hoy" se apaga solo con el cambio de jornada, sin que nadie guarde: entra en
  // la versión para que una pantalla que quedó abierta no lo vuelva a prender.
  const version = guardadaEn ? `${guardadaEn.toISOString()}|${config.cerradoHoy}` : null;
  return (
    <PanelConfiguracion
      config={{ ...config, horarios: horariosComoLista(horarios) }}
      version={version}
    />
  );
}
