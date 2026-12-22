import type { Metadata } from 'next';
import { EnConstruccion } from '../_components/en-construccion';

export const metadata: Metadata = { title: 'Zonas de envío · Verde Oliva' };

export default function ZonasPage() {
  return <EnConstruccion titulo="Zonas de envío" ticket="VO-7" />;
}
