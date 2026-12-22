import type { Metadata } from 'next';
import { EnConstruccion } from '../../_components/en-construccion';

export const metadata: Metadata = { title: 'Tomar pedido · Verde Oliva' };

export default function NuevoPedidoPage() {
  return <EnConstruccion titulo="Tomar pedido" ticket="VO-8" />;
}
