import type { Metadata } from 'next';
import { PEDIDOS_MUESTRA } from './_datos-muestra';
import { PanelReportes } from './_components/panel-reportes';

export const metadata: Metadata = { title: 'Reportes · Verde Oliva' };

export default function ReportesPage() {
  return (
    <>
      <header className="px-7 pb-4 pt-6 celular:px-4 celular:pb-3 celular:pt-4">
        <h1 className="font-display text-[26px] font-extrabold tracking-tight">Reporte de ventas</h1>
        <p className="text-[14px] text-muted">Pedidos y total vendido por rango de fechas.</p>
      </header>
      <PanelReportes pedidos={PEDIDOS_MUESTRA} />
    </>
  );
}
