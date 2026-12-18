import test from 'node:test';
import assert from 'node:assert/strict';
import { subtotalLinea, totalPedido } from './calculo';

test('subtotalLinea multiplica cantidad por precio', () => {
  assert.equal(subtotalLinea({ cantidad: 3, precioUnitarioCentavos: 1500 }), 4500);
});

test('totalPedido suma las líneas', () => {
  assert.equal(
    totalPedido([
      { cantidad: 2, precioUnitarioCentavos: 1000 },
      { cantidad: 1, precioUnitarioCentavos: 2500 },
    ]),
    4500,
  );
});

test('totalPedido suma el costo de envío', () => {
  assert.equal(
    totalPedido([{ cantidad: 1, precioUnitarioCentavos: 1000 }], 800),
    1800,
  );
});

test('totalPedido de un pedido vacío es cero', () => {
  assert.equal(totalPedido([]), 0);
});
