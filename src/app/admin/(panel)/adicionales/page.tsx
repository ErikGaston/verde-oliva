import type { Metadata } from 'next';
import { ADICIONALES_MUESTRA } from './_datos-muestra';
import { PanelAdicionales } from './_components/panel-adicionales';

export const metadata: Metadata = { title: 'Adicionales · Verde Oliva' };

export default function AdicionalesPage() {
  return (
    <>
      <header className="px-7 pb-4 pt-6 celular:px-4 celular:pb-3 celular:pt-4">
        <h1 className="font-display text-[26px] font-extrabold tracking-tight">
          Adicionales
        </h1>
        <p className="text-[14px] text-muted">
          Extras con precio (cheddar, huevo, panceta…) que se tildan sobre
          cualquier ítem al tomar el pedido.
        </p>
      </header>
      <PanelAdicionales adicionales={ADICIONALES_MUESTRA} />
    </>
  );
}
