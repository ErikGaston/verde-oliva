import test from 'node:test';
import assert from 'node:assert/strict';
import { cantidadVendidos, ticketPromedio, totalVendido } from './ventas';
import type { PedidoVenta } from './ventas';

const pedidos: PedidoVenta[] = [
  { totalCentavos: 800000, estado: 'entregado' },
  { totalCentavos: 500000, estado: 'listo' },
  { totalCentavos: 300000, estado: 'en_preparacion' },
  { totalCentavos: 999999, estado: 'cancelado' }, // no cuenta
];

test('total vendido suma los no cancelados', () => {
  assert.equal(totalVendido(pedidos), 1600000);
});

test('cantidad vendida excluye los cancelados', () => {
  assert.equal(cantidadVendidos(pedidos), 3);
});

test('ticket promedio sobre los no cancelados', () => {
  // 1.600.000 / 3 = 533333.33 → 533333
  assert.equal(ticketPromedio(pedidos), 533333);
});

test('todo vacío o todo cancelado da cero sin dividir por cero', () => {
  assert.equal(totalVendido([]), 0);
  assert.equal(ticketPromedio([]), 0);
  assert.equal(ticketPromedio([{ totalCentavos: 100, estado: 'cancelado' }]), 0);
});
