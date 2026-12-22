import type { Metadata } from 'next';
import { EnConstruccion } from '../_components/en-construccion';

export const metadata: Metadata = { title: 'Pedidos · Verde Oliva' };

export default function PedidosPage() {
  return <EnConstruccion titulo="Pedidos" ticket="VO-9" />;
}
