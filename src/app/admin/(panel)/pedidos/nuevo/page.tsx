import type { Metadata } from 'next';
import { TomarPedido } from './_components/tomar-pedido';
import { PRODUCTOS_MUESTRA, RUBROS_MUESTRA } from '../../productos/_datos-muestra';
import { ZONAS_MUESTRA } from '../_datos-muestra';

export const metadata: Metadata = { title: 'Tomar pedido · Verde Oliva' };

export default function NuevoPedidoPage() {
  // ⚠️ Datos de muestra — productos y zonas reales llegan con VO-1.
  return (
    <TomarPedido productos={PRODUCTOS_MUESTRA} rubros={RUBROS_MUESTRA} zonas={ZONAS_MUESTRA} />
  );
}
