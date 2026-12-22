import type { Metadata } from 'next';
import { ZONA_LOCAL } from '@/lib/fechas';
import { PEDIDOS_MUESTRA } from './_datos-muestra';
import { ListaPedidos } from './_components/lista-pedidos';

export const metadata: Metadata = {
  title: 'Pedidos · Verde Oliva',
};

// Fecha del día de los pedidos de muestra (fija, no `new Date`): con la base real
// (VO-1) pasará a ser el día consultado. "Jueves 22 de diciembre".
function fechaLarga(d: Date): string {
  const texto = new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: ZONA_LOCAL,
  }).format(d);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export default function PedidosPage() {
  const fecha = PEDIDOS_MUESTRA.length > 0 ? fechaLarga(PEDIDOS_MUESTRA[0].creadoEn) : '';
  return <ListaPedidos pedidos={PEDIDOS_MUESTRA} fecha={fecha} />;
}
