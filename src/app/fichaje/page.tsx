import type { Metadata } from 'next';
import { proximaAccion } from '@/lib/rrhh/fichaje';
import { KioscoFichaje, type EmpleadoConProxima } from './_components/kiosco-fichaje';
import { EMPLEADOS_FICHAJE, MARCAS_MUESTRA } from './_datos-muestra';

export const metadata: Metadata = { title: 'Fichaje · Verde Oliva' };

export default function FichajePage() {
  // Estado derivado de las marcas de muestra. Fechas fijas → sin runtime data en
  // el prerender (compatible con cacheComponents). En VO-1 lo recalcula el
  // servidor con las marcas reales de cada empleado.
  const empleados: EmpleadoConProxima[] = EMPLEADOS_FICHAJE.map((e) => ({
    ...e,
    proxima: proximaAccion(MARCAS_MUESTRA[e.id] ?? []),
  }));
  return <KioscoFichaje empleados={empleados} />;
}
