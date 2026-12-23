import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { puedeEditar } from '@/lib/pedidos/estado';
import { ADICIONALES_MUESTRA } from '../../../adicionales/_datos-muestra';
import { PRODUCTOS_MUESTRA, RUBROS_MUESTRA } from '../../../productos/_datos-muestra';
import { pedidoMuestraPorId, ZONAS_MUESTRA } from '../../_datos-muestra';
import { LIBRETA_MUESTRA } from '../../nuevo/_libreta-muestra';
import {
  type PedidoInicial,
  TomarPedido,
} from '../../nuevo/_components/tomar-pedido';

export const metadata: Metadata = {
  title: 'Editar pedido · Verde Oliva',
};

// Ruta dinámica por id, no se prerenderiza.
export const instant = false;

export default async function EditarPedidoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const esAdmin = session?.user?.rol === 'admin';
  const pedido = pedidoMuestraPorId(Number(id));
  if (!pedido) notFound();

  // No se edita un pedido ya entregado o cancelado (regla de estado.ts).
  if (!puedeEditar(pedido.estado)) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="max-w-sm text-[15px] text-muted">
          El pedido #{pedido.id} ya no se puede editar (está entregado o cancelado).
        </p>
        <Link
          href={`/admin/pedidos/${pedido.id}`}
          className="flex h-11 items-center rounded-xl bg-olive-600 px-5 font-semibold text-cream"
        >
          Volver al pedido
        </Link>
      </div>
    );
  }

  // Precarga: si una línea coincide por nombre con un producto actual, se usa su
  // id (así tocar ese producto en la grilla incrementa la línea); si no, un id
  // sintético para que la línea viva igual (snapshot de un producto que cambió).
  const inicial: PedidoInicial = {
    items: pedido.detalles.map((d, i) => {
      const prod = PRODUCTOS_MUESTRA.find((p) => p.nombre === d.nombreProducto);
      return {
        id: prod?.id ?? 100_000 + i,
        nombre: d.nombreProducto,
        precioCentavos: d.precioUnitarioCentavos,
        cantidad: d.cantidad,
        // Adicionales de la línea (VO-27); solo los que todavía tienen id se
        // pueden re-tildar en el selector (el snapshot sin id quedó histórico).
        adicionales: (d.adicionales ?? [])
          .filter((a): a is typeof a & { adicionalId: number } => a.adicionalId !== null)
          .map((a) => ({ adicionalId: a.adicionalId, nombre: a.nombre, precioCentavos: a.precioCentavos })),
      };
    }),
    origen: pedido.origen,
    entregaDomicilio: pedido.entregaDomicilio,
    zonaId: pedido.zonaEnvioId ?? '',
    clienteNombre: pedido.clienteNombre ?? '',
    clienteTelefono: pedido.clienteTelefono ?? '',
    direccion: pedido.direccion ?? '',
    notas: pedido.notas ?? '',
    // Pago (VO-24): los montos guardados en centavos vuelven a pesos (texto).
    formaPago: pedido.formaPago,
    pagaCon: pedido.pagaConCentavos ? String(pedido.pagaConCentavos / 100) : '',
    ajusteTipo: pedido.recargoCentavos > 0 ? 'recargo' : 'descuento',
    ajusteMonto:
      pedido.descuentoCentavos > 0
        ? String(pedido.descuentoCentavos / 100)
        : pedido.recargoCentavos > 0
          ? String(pedido.recargoCentavos / 100)
          : '',
  };

  return (
    <TomarPedido
      productos={PRODUCTOS_MUESTRA}
      rubros={RUBROS_MUESTRA}
      zonas={ZONAS_MUESTRA}
      adicionalesDisponibles={ADICIONALES_MUESTRA.filter((a) => a.activo)}
      libreta={LIBRETA_MUESTRA}
      modo="editar"
      pedidoId={pedido.id}
      inicial={inicial}
      esAdmin={esAdmin}
    />
  );
}
