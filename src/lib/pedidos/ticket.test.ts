import { test } from 'node:test';
import assert from 'node:assert/strict';
import { precioCorto } from '../dinero';
import type { PedidoArmado } from './armado';
import {
  ANCHO_TICKET,
  armarComanda,
  armarComprobante,
  centrar,
  derecha,
  envolver,
  extremos,
  separador,
  vueltoCentavos,
  type DatosTicket,
} from './ticket';

const PEDIDO: PedidoArmado = {
  detalles: [
    {
      nombreProducto: 'Lomo completo',
      cantidad: 2,
      precioUnitarioCentavos: 400000,
      subtotalCentavos: 900000,
      adicionales: [
        { nombre: 'Cheddar', precioCentavos: 25000 },
        { nombre: 'Huevo', precioCentavos: 25000 },
      ],
    },
    {
      nombreProducto: 'Papas fritas',
      cantidad: 1,
      precioUnitarioCentavos: 250000,
      subtotalCentavos: 250000,
      adicionales: [],
    },
  ],
  subtotalCentavos: 1150000,
  costoEnvioCentavos: 120000,
  descuentoCentavos: 0,
  recargoCentavos: 0,
  totalCentavos: 1270000,
};

const DATOS: DatosTicket = {
  nombreLocal: 'Verde Oliva',
  direccionLocal: 'Av. Olivares, Barrio Mi Valle Golf',
  telefonoLocal: '351 388-1552',
  nroPedido: 123,
  fecha: new Date('2026-12-22T23:30:00-03:00'),
  entrega: 'envio',
  clienteNombre: 'Juan Perez',
  clienteTelefono: '351 555 0100',
  direccionEntrega: 'Calle Falsa 123, Centro',
  notas: 'Sin tomate, timbre roto',
  formaPago: 'Efectivo',
  pagaConCentavos: 1500000,
};

test('ninguna línea supera el ancho del ticket (40 col)', () => {
  for (const linea of armarComanda(PEDIDO, DATOS)) {
    assert.ok(linea.length <= ANCHO_TICKET, `comanda: "${linea}" (${linea.length})`);
  }
  for (const linea of armarComprobante(PEDIDO, DATOS)) {
    assert.ok(linea.length <= ANCHO_TICKET, `comprobante: "${linea}" (${linea.length})`);
  }
});

test('la comanda NO lleva precios', () => {
  const comanda = armarComanda(PEDIDO, DATOS);
  assert.ok(comanda.every((l) => !l.includes('$')), 'la comanda no debe tener $');
});

test('la comanda lista ítems, adicionales y notas', () => {
  const comanda = armarComanda(PEDIDO, DATOS);
  const texto = comanda.join('\n');
  assert.ok(comanda.some((l) => l.includes('COMANDA')));
  assert.ok(comanda.some((l) => l === '2x Lomo completo'));
  assert.ok(comanda.some((l) => l === '  + Cheddar'));
  assert.ok(comanda.some((l) => l === '  + Huevo'));
  assert.ok(comanda.some((l) => l === '1x Papas fritas'));
  assert.ok(texto.includes('Notas: Sin tomate'));
  assert.ok(texto.includes('Entrega: Envio a domicilio'));
});

test('el comprobante lleva precios, total y "pago al recibir"', () => {
  const comp = armarComprobante(PEDIDO, DATOS);
  const texto = comp.join('\n');
  assert.ok(comp.some((l) => l.startsWith('TOTAL') && l.includes(precioCorto(1270000))));
  assert.ok(comp.some((l) => l.startsWith('Subtotal') && l.includes(precioCorto(1150000))));
  assert.ok(comp.some((l) => l.startsWith('Envio') && l.includes(precioCorto(120000))));
  assert.ok(texto.includes('Pago: al recibir'));
  // El ítem muestra su subtotal de línea.
  assert.ok(comp.some((l) => l.includes('Lomo completo') && l.includes(precioCorto(900000))));
});

test('el comprobante muestra forma de pago y vuelto en efectivo', () => {
  const comp = armarComprobante(PEDIDO, DATOS);
  assert.ok(comp.some((l) => l.includes('Forma de pago: Efectivo')));
  assert.ok(comp.some((l) => l.startsWith('Paga con') && l.includes(precioCorto(1500000))));
  // Vuelto = 1.500.000 - 1.270.000 = 230.000 centavos.
  assert.ok(comp.some((l) => l.startsWith('Vuelto') && l.includes(precioCorto(230000))));
});

test('sin envío ni ajustes no se imprime el desglose, solo el total', () => {
  const soloRetira: PedidoArmado = {
    ...PEDIDO,
    costoEnvioCentavos: 0,
    subtotalCentavos: 1150000,
    totalCentavos: 1150000,
  };
  const comp = armarComprobante(soloRetira, { ...DATOS, entrega: 'retira', direccionEntrega: undefined });
  assert.ok(!comp.some((l) => l.startsWith('Subtotal')));
  assert.ok(!comp.some((l) => l.startsWith('Envio')));
  assert.ok(comp.some((l) => l.startsWith('TOTAL') && l.includes(precioCorto(1150000))));
  assert.ok(comp.some((l) => l.includes('Retiro en el local')));
});

test('descuento y recargo aparecen en el desglose cuando existen', () => {
  const conDescuento: PedidoArmado = { ...PEDIDO, descuentoCentavos: 50000 };
  const comp = armarComprobante(conDescuento, DATOS);
  assert.ok(comp.some((l) => l.startsWith('Descuento') && l.includes(`-${precioCorto(50000)}`)));
});

test('vueltoCentavos: diferencia si alcanza, null si no', () => {
  assert.equal(vueltoCentavos(1270000, 1500000), 230000);
  assert.equal(vueltoCentavos(1270000, 1270000), 0);
  assert.equal(vueltoCentavos(1270000, 1000000), null);
  assert.equal(vueltoCentavos(1270000, undefined), null);
});

test('centrar, derecha, separador respetan el ancho', () => {
  assert.equal(centrar('hola', 10).length, 7); // 3 espacios + "hola", sin relleno a la derecha
  assert.ok(centrar('hola', 10).endsWith('hola'));
  assert.equal(derecha('hola', 10), '      hola');
  assert.equal(separador(5), '-----');
  assert.equal(separador(5, '='), '=====');
});

test('extremos alinea y preserva el valor de la derecha', () => {
  const l = extremos('Total', '$9.000', 40);
  assert.equal(l.length, 40);
  assert.ok(l.startsWith('Total'));
  assert.ok(l.endsWith('$9.000'));
});

test('envolver parte por palabras y respeta el ancho', () => {
  const lineas = envolver('Milanesa napolitana con papas y dos huevos fritos', 20);
  for (const l of lineas) assert.ok(l.length <= 20, `"${l}" (${l.length})`);
  assert.equal(lineas.join(' '), 'Milanesa napolitana con papas y dos huevos fritos');
});

test('envolver parte palabras más largas que el ancho', () => {
  const lineas = envolver('Supercalifragilisticoespialidoso', 10);
  for (const l of lineas) assert.ok(l.length <= 10);
});
