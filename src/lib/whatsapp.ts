import { centavosAPesos } from './dinero';
import { subtotalLinea } from './pedidos/calculo';

// Armado del pedido para enviar por WhatsApp (deep link tipo Pedix). La web
// pública NO guarda el pedido: arma este mensaje y abre WhatsApp. Todo lo que
// entra al link va codificado con encodeURIComponent para no romper la URL ni
// inyectar contenido en el mensaje.

export interface ItemPedidoWhatsApp {
  nombre: string;
  cantidad: number;
  precioUnitarioCentavos: number;
}

export type TipoEntrega = 'retira' | 'envio';

export interface PedidoWhatsApp {
  items: ItemPedidoWhatsApp[];
  totalCentavos: number;
  entrega?: TipoEntrega;
  direccion?: string;
  nombreCliente?: string;
  notas?: string;
}

export function construirMensajePedido(pedido: PedidoWhatsApp): string {
  const lineas: string[] = ['Hola! Quiero hacer un pedido:', ''];

  for (const item of pedido.items) {
    const sub = subtotalLinea({
      cantidad: item.cantidad,
      precioUnitarioCentavos: item.precioUnitarioCentavos,
    });
    lineas.push(`• ${item.cantidad}x ${item.nombre} — ${centavosAPesos(sub)}`);
  }

  lineas.push('', `Total: ${centavosAPesos(pedido.totalCentavos)}`);

  if (pedido.entrega === 'envio') {
    lineas.push(pedido.direccion ? `Envío a: ${pedido.direccion}` : 'Con envío');
  } else if (pedido.entrega === 'retira') {
    lineas.push('Retiro en el local');
  }
  if (pedido.nombreCliente) lineas.push(`Nombre: ${pedido.nombreCliente}`);
  if (pedido.notas) lineas.push(`Notas: ${pedido.notas}`);

  return lineas.join('\n');
}

/**
 * Link wa.me al WhatsApp del local con el pedido pre-cargado.
 * `numeroLocal` es el número del local (config); se deja solo con dígitos.
 */
export function construirLinkWhatsApp(
  numeroLocal: string,
  pedido: PedidoWhatsApp,
): string {
  const numero = numeroLocal.replace(/\D/g, '');
  if (numero.length < 8) {
    throw new Error('Número de WhatsApp del local inválido');
  }
  const texto = encodeURIComponent(construirMensajePedido(pedido));
  return `https://wa.me/${numero}?text=${texto}`;
}
