import type { Metadata } from 'next';
import { auth } from '@/auth';
import { TomarPedido } from './_components/tomar-pedido';
import { LIBRETA_MUESTRA } from './_libreta-muestra';
import { ADICIONALES_MUESTRA } from '../../adicionales/_datos-muestra';
import { PRODUCTOS_MUESTRA, RUBROS_MUESTRA } from '../../productos/_datos-muestra';
import { ZONAS_MUESTRA } from '../_datos-muestra';

export const metadata: Metadata = { title: 'Tomar pedido · Verde Oliva' };

export default async function NuevoPedidoPage() {
  // El ajuste manual (descuento/recargo) es solo admin (VO-24).
  const session = await auth();
  const esAdmin = session?.user?.rol === 'admin';
  // ⚠️ Datos de muestra — productos y zonas reales llegan con VO-1.
  return (
    <TomarPedido
      productos={PRODUCTOS_MUESTRA}
      rubros={RUBROS_MUESTRA}
      zonas={ZONAS_MUESTRA}
      adicionalesDisponibles={ADICIONALES_MUESTRA.filter((a) => a.activo)}
      libreta={LIBRETA_MUESTRA}
      esAdmin={esAdmin}
    />
  );
}
