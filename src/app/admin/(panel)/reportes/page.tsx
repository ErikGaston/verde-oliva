import type { Metadata } from 'next';
import { EnConstruccion } from '../_components/en-construccion';

export const metadata: Metadata = { title: 'Reportes · Verde Oliva' };

export default function ReportesPage() {
  return <EnConstruccion titulo="Reportes" ticket="VO-12" />;
}
