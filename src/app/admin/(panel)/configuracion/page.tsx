import type { Metadata } from 'next';
import { CONFIG_MUESTRA } from './_datos-muestra';
import { PanelConfiguracion } from './_components/panel-configuracion';

export const metadata: Metadata = { title: 'Configuración · Verde Oliva' };

export default function ConfiguracionPage() {
  return (
    <>
      <header className="px-7 pb-4 pt-6 celular:px-4 celular:pb-3 celular:pt-4">
        <h1 className="font-display text-[26px] font-extrabold tracking-tight">Configuración del local</h1>
        <p className="text-[14px] text-muted">Nombre, WhatsApp, mínimo de pedido y estado de hoy.</p>
      </header>
      <PanelConfiguracion config={CONFIG_MUESTRA} />
    </>
  );
}
