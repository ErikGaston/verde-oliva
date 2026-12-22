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

test('totalPedido resta el descuento', () => {
  assert.equal(
    totalPedido([{ cantidad: 1, precioUnitarioCentavos: 10000 }], 0, {
      descuentoCentavos: 2000,
    }),
    8000,
  );
});

test('totalPedido suma el recargo', () => {
  assert.equal(
    totalPedido([{ cantidad: 1, precioUnitarioCentavos: 10000 }], 0, {
      recargoCentavos: 1500,
    }),
    11500,
  );
});

test('totalPedido aplica envío y descuento juntos', () => {
  assert.equal(
    totalPedido([{ cantidad: 1, precioUnitarioCentavos: 10000 }], 1200, {
      descuentoCentavos: 2000,
    }),
    9200,
  );
});

test('totalPedido nunca es negativo (descuento mayor que todo)', () => {
  assert.equal(
    totalPedido([{ cantidad: 1, precioUnitarioCentavos: 1000 }], 0, {
      descuentoCentavos: 5000,
    }),
    0,
  );
});
