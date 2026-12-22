import type { Metadata } from 'next';
import { ZONAS_MUESTRA } from './_datos-muestra';
import { PanelZonas } from './_components/panel-zonas';

export const metadata: Metadata = { title: 'Zonas de envío · Verde Oliva' };

export default function ZonasPage() {
  return (
    <>
      <header className="px-7 pb-4 pt-6">
        <h1 className="font-display text-[26px] font-extrabold tracking-tight">Zonas de envío</h1>
        <p className="text-[14px] text-muted">
          El costo de envío sale de la zona que elegís al tomar el pedido.
        </p>
      </header>
      <PanelZonas zonas={ZONAS_MUESTRA} />
    </>
  );
}
