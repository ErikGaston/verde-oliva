import type { Metadata } from 'next';
import { EMPLEADOS_ACTIVOS, MARCAS_MUESTRA, MES_MUESTRA } from './_datos-muestra';
import { PanelHoras } from './_components/panel-horas';

export const metadata: Metadata = { title: 'Horas · Verde Oliva' };

export default function HorasPage() {
  return (
    <PanelHoras empleados={EMPLEADOS_ACTIVOS} marcas={MARCAS_MUESTRA} mesInicial={MES_MUESTRA} />
  );
}
