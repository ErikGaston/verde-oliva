import { precioCorto } from '../dinero';
import { formatearFechaHoraCordoba } from '../fechas';
import type { PedidoArmado } from './armado';

// Contenido de los tickets del pedido (VO-11). Lógica PURA y testeable: arma las
// dos copias como líneas de texto monoespaciado (ancho fijo, como el legacy
// CreateTicket.cs: 40 columnas). Es agnóstica del transporte: estas líneas las
// renderiza un <pre> HTML para imprimir con `@media print` + Chrome
// `--kiosk-printing` (Opción A del spike docs/tecnico/impresion-termica.md), y
// servirían igual para ESC/POS crudo (fallback QZ Tray) si hiciera falta en VO-19.
//
// Dos copias:
//  - COMANDA (cocina): ítems, cantidades, adicionales y notas. SIN precios.
//  - COMPROBANTE (cliente): ítems con precios, totales y "pago al recibir".

export type EntregaTicket = 'envio' | 'retira';

export interface DatosTicket {
  nombreLocal: string;
  direccionLocal?: string;
  telefonoLocal?: string;
  /** Número del pedido, si ya está persistido (VO-1). Opcional. */
  nroPedido?: number | string;
  fecha: Date;
  entrega: EntregaTicket;
  clienteNombre?: string;
  clienteTelefono?: string;
  /** Dirección de entrega (solo envío). */
  direccionEntrega?: string;
  /** Hora/momento de entrega deseado (texto libre). */
  horario?: string;
  notas?: string;
  /** Texto de la forma de pago ya legible (ej. "Efectivo"). */
  formaPago?: string;
  /** Monto con el que paga el cliente (efectivo), para el vuelto. */
  pagaConCentavos?: number;
}

export const ANCHO_TICKET = 40;

/** Recorta un texto a `ancho` columnas (no agrega relleno). */
function recortar(texto: string, ancho: number): string {
  return texto.length > ancho ? texto.slice(0, ancho) : texto;
}

/** Centra un texto en `ancho` columnas. */
export function centrar(texto: string, ancho: number): string {
  const t = recortar(texto, ancho);
  const libre = ancho - t.length;
  const izq = Math.floor(libre / 2);
  return ' '.repeat(izq) + t;
}

/** Alinea un texto a la derecha en `ancho` columnas. */
export function derecha(texto: string, ancho: number): string {
  const t = recortar(texto, ancho);
  return ' '.repeat(ancho - t.length) + t;
}

/**
 * Pone `izq` a la izquierda y `der` a la derecha, rellenando el medio con
 * espacios. Si no entran juntos, recorta `izq` para que `der` quede completo.
 */
export function extremos(izq: string, der: string, ancho: number): string {
  const d = recortar(der, ancho);
  const espacioIzq = ancho - d.length - 1; // al menos 1 espacio de separación
  const i = recortar(izq, Math.max(0, espacioIzq));
  const relleno = ancho - i.length - d.length;
  return i + ' '.repeat(Math.max(1, relleno)) + d;
}

/** Línea separadora de `ancho` columnas con el caracter dado. */
export function separador(ancho: number, char = '-'): string {
  return char.repeat(ancho);
}

/** Envuelve un texto por palabras a `ancho` columnas (parte palabras largas). */
export function envolver(texto: string, ancho: number): string[] {
  const palabras = texto.split(/\s+/).filter(Boolean);
  const lineas: string[] = [];
  let actual = '';
  for (let palabra of palabras) {
    // Palabra más larga que el ancho: se parte en trozos.
    while (palabra.length > ancho) {
      if (actual) {
        lineas.push(actual);
        actual = '';
      }
      lineas.push(palabra.slice(0, ancho));
      palabra = palabra.slice(ancho);
    }
    if (actual === '') {
      actual = palabra;
    } else if (actual.length + 1 + palabra.length <= ancho) {
      actual += ' ' + palabra;
    } else {
      lineas.push(actual);
      actual = palabra;
    }
  }
  if (actual) lineas.push(actual);
  return lineas.length > 0 ? lineas : [''];
}

/** Línea(s) de un adicional tildado, con sangría "  + " y wrap colgante. */
function lineasAdicional(nombre: string, ancho: number): string[] {
  const linea = `  + ${nombre}`;
  if (linea.length <= ancho) return [linea];
  return envolver(nombre, ancho - 4).map((t, i) => (i === 0 ? `  + ${t}` : `    ${t}`));
}

/** Líneas de un ítem con su precio a la derecha; envuelve el nombre si es largo. */
function lineasItemConPrecio(
  cantidad: number,
  nombre: string,
  precioStr: string,
  ancho: number,
): string[] {
  const prefijo = `${cantidad}x ${nombre}`;
  if (prefijo.length + 1 + precioStr.length <= ancho) {
    return [extremos(prefijo, precioStr, ancho)];
  }
  // Nombre largo: se envuelve a ancho completo y el precio va en su propia línea.
  return [...envolver(prefijo, ancho), derecha(precioStr, ancho)];
}

/** Líneas con los datos de entrega/cliente comunes a las dos copias. */
function lineasEntrega(datos: DatosTicket, ancho: number): string[] {
  const lineas: string[] = [];
  lineas.push(
    datos.entrega === 'envio' ? 'Entrega: Envio a domicilio' : 'Entrega: Retiro en el local',
  );
  if (datos.clienteNombre) lineas.push(...envolver(`Cliente: ${datos.clienteNombre}`, ancho));
  if (datos.clienteTelefono) lineas.push(`Tel: ${datos.clienteTelefono}`);
  if (datos.entrega === 'envio' && datos.direccionEntrega) {
    lineas.push(...envolver(`Dir: ${datos.direccionEntrega}`, ancho));
  }
  if (datos.horario) lineas.push(...envolver(`Hora: ${datos.horario}`, ancho));
  return lineas;
}

/** Línea del encabezado "Pedido #N        dd/mm/aaaa hh:mm". */
function lineaCabecera(datos: DatosTicket, ancho: number): string {
  const nro = datos.nroPedido != null ? `Pedido #${datos.nroPedido}` : 'Pedido';
  return extremos(nro, formatearFechaHoraCordoba(datos.fecha), ancho);
}

/**
 * COMANDA (cocina): qué preparar. Ítems, cantidades, adicionales y notas.
 * SIN precios (la cocina no cobra).
 */
export function armarComanda(
  pedido: PedidoArmado,
  datos: DatosTicket,
  ancho: number = ANCHO_TICKET,
): string[] {
  const l: string[] = [];
  l.push(centrar(datos.nombreLocal, ancho));
  l.push(centrar('*** COMANDA ***', ancho));
  l.push(separador(ancho));
  l.push(lineaCabecera(datos, ancho));
  l.push(...lineasEntrega(datos, ancho));
  l.push(separador(ancho));
  for (const d of pedido.detalles) {
    l.push(...envolver(`${d.cantidad}x ${d.nombreProducto}`, ancho));
    for (const a of d.adicionales) l.push(...lineasAdicional(a.nombre, ancho));
  }
  if (datos.notas) {
    l.push(separador(ancho));
    l.push(...envolver(`Notas: ${datos.notas}`, ancho));
  }
  l.push(separador(ancho, '='));
  return l;
}

/** Vuelto en centavos para pago en efectivo, o null si no corresponde. */
export function vueltoCentavos(totalCentavos: number, pagaConCentavos?: number): number | null {
  if (pagaConCentavos == null || pagaConCentavos < totalCentavos) return null;
  return pagaConCentavos - totalCentavos;
}

/**
 * COMPROBANTE (cliente): ítems con precios, totales y forma de pago. El pago es
 * al recibir (la web no cobra online).
 */
export function armarComprobante(
  pedido: PedidoArmado,
  datos: DatosTicket,
  ancho: number = ANCHO_TICKET,
): string[] {
  const l: string[] = [];
  l.push(centrar(datos.nombreLocal, ancho));
  if (datos.direccionLocal) l.push(...envolver(datos.direccionLocal, ancho).map((t) => centrar(t, ancho)));
  if (datos.telefonoLocal) l.push(centrar(`Tel: ${datos.telefonoLocal}`, ancho));
  l.push(separador(ancho));
  l.push(lineaCabecera(datos, ancho));
  l.push(...lineasEntrega(datos, ancho));
  l.push(separador(ancho));

  for (const d of pedido.detalles) {
    l.push(...lineasItemConPrecio(d.cantidad, d.nombreProducto, precioCorto(d.subtotalCentavos), ancho));
    for (const a of d.adicionales) l.push(...lineasAdicional(a.nombre, ancho));
  }
  l.push(separador(ancho));

  // Totales: solo se muestran envío/descuento/recargo si existen.
  const mostrarDesglose =
    pedido.costoEnvioCentavos > 0 ||
    pedido.descuentoCentavos > 0 ||
    pedido.recargoCentavos > 0;
  if (mostrarDesglose) {
    l.push(extremos('Subtotal', precioCorto(pedido.subtotalCentavos), ancho));
    if (pedido.costoEnvioCentavos > 0) {
      l.push(extremos('Envio', precioCorto(pedido.costoEnvioCentavos), ancho));
    }
    if (pedido.descuentoCentavos > 0) {
      l.push(extremos('Descuento', `-${precioCorto(pedido.descuentoCentavos)}`, ancho));
    }
    if (pedido.recargoCentavos > 0) {
      l.push(extremos('Recargo', precioCorto(pedido.recargoCentavos), ancho));
    }
  }
  l.push(extremos('TOTAL', precioCorto(pedido.totalCentavos), ancho));
  l.push(separador(ancho));

  if (datos.formaPago) {
    l.push(`Forma de pago: ${datos.formaPago}`);
    const vuelto = vueltoCentavos(pedido.totalCentavos, datos.pagaConCentavos);
    if (datos.pagaConCentavos != null) {
      l.push(extremos('Paga con', precioCorto(datos.pagaConCentavos), ancho));
    }
    if (vuelto != null) l.push(extremos('Vuelto', precioCorto(vuelto), ancho));
    l.push(separador(ancho));
  }

  if (datos.notas) {
    l.push(...envolver(`Notas: ${datos.notas}`, ancho));
    l.push(separador(ancho));
  }

  l.push(centrar('Gracias por tu compra!', ancho));
  l.push(centrar('Pago: al recibir', ancho));
  l.push(separador(ancho, '='));
  return l;
}
