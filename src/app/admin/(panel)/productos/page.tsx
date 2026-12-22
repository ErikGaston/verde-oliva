import type { Metadata } from 'next';
import { EnConstruccion } from '../_components/en-construccion';

export const metadata: Metadata = { title: 'Productos · Verde Oliva' };

export default function ProductosPage() {
  return <EnConstruccion titulo="Productos" ticket="VO-5" />;
}
