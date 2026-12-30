import { precioCorto } from './dinero';
import { subtotalLinea } from './pedidos/calculo';

// Armado del pedido para enviar por WhatsApp (deep link tipo Pedix). La web
// pública NO guarda el pedido: arma este mensaje y abre WhatsApp. Todo lo que
// entra al link va codificado con encodeURIComponent para no romper la URL ni
// inyectar contenido en el mensaje.

export interface ItemPedidoWhatsApp {
  nombre: string;
  cantidad: number;
  precioUnitarioCentavos: number;
  /** Adicionales del ítem: se suman a cada unidad (VO-27). */
  adicionales?: { nombre: string; precioCentavos: number }[];
  /** Aclaración del cliente para este ítem (VO-36): "sin cebolla". */
  nota?: string;
}

export type TipoEntrega = 'retira' | 'envio';

export interface PedidoWhatsApp {
  items: ItemPedidoWhatsApp[];
  totalCentavos: number;
  entrega?: TipoEntrega;
  /** Costo del envío ya incluido en totalCentavos; se muestra desglosado. */
  costoEnvioCentavos?: number;
  /** Zona de envío elegida. Sin zona, el costo queda a confirmar por el local. */
  zona?: string;
  direccion?: string;
  nombreCliente?: string;
  telefono?: string;
  /** Hora/momento de entrega deseado (texto libre, opcional). */
  horario?: string;
  notas?: string;
}

export function construirMensajePedido(pedido: PedidoWhatsApp): string {
  const lineas: string[] = ['Hola! Quiero hacer un pedido:', ''];

  for (const item of pedido.items) {
    lineas.push(`• ${item.cantidad}x ${item.nombre} — ${precioCorto(subtotalLinea(item))}`);
    for (const a of item.adicionales ?? []) {
      lineas.push(`   + ${a.nombre} (${precioCorto(a.precioCentavos)}${item.cantidad > 1 ? ' c/u' : ''})`);
    }
    if (item.nota) lineas.push(`   ✎ ${item.nota}`);
  }

  // Entrega + datos de contacto que carga el cliente.
  const datos: string[] = [];
  if (pedido.entrega === 'envio') {
    datos.push('Entrega: Envío a domicilio');
    if (pedido.zona) datos.push(`Zona: ${pedido.zona}`);
    if (pedido.direccion) datos.push(`Dirección: ${pedido.direccion}`);
  } else if (pedido.entrega === 'retira') {
    datos.push('Entrega: Retiro en el local');
  }
  if (pedido.nombreCliente) datos.push(`Nombre: ${pedido.nombreCliente}`);
  if (pedido.telefono) datos.push(`Teléfono: ${pedido.telefono}`);
  if (pedido.horario) datos.push(`Hora: ${pedido.horario}`);
  if (pedido.notas) datos.push(`Aclaraciones: ${pedido.notas}`);
  if (datos.length > 0) lineas.push('', ...datos);

  // Totales. Si hay envío, se muestra el desglose para que la cuenta cierre.
  const envio = pedido.entrega === 'envio' ? pedido.costoEnvioCentavos ?? 0 : 0;
  lineas.push('');
  if (pedido.entrega === 'envio' && !pedido.zona) {
    lineas.push('Envío: a confirmar');
    lineas.push(`Total sin envío: ${precioCorto(pedido.totalCentavos)}`);
  } else {
    if (pedido.entrega === 'envio') {
      lineas.push(`Subtotal: ${precioCorto(pedido.totalCentavos - envio)}`);
      lineas.push(`Envío: ${envio > 0 ? precioCorto(envio) : 'sin cargo'}`);
    }
    lineas.push(`Total: ${precioCorto(pedido.totalCentavos)}`);
  }

  lineas.push('', 'Pago: al recibir');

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
