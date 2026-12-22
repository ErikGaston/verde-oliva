import type { Metadata } from 'next';
import { EnConstruccion } from '../../_components/en-construccion';

export const metadata: Metadata = { title: 'Aumento por rubro · Verde Oliva' };

// El aumento de precios por rubro es su propio ticket (VO-6). La lógica de
// cálculo ya existe en src/lib (sesión [6ecea9]); falta la pantalla.
export default function AumentoPage() {
  return <EnConstruccion titulo="Aumento por rubro" ticket="VO-6" />;
}
