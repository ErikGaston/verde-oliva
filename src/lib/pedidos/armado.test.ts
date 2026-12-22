import test from 'node:test';
import assert from 'node:assert/strict';
import { armarPedido } from './armado';
import type { LineaPedidoInput } from '../validaciones/pedido';

const lineas: LineaPedidoInput[] = [
  { nombreProducto: 'Lomo completo', cantidad: 2, precioUnitarioCentavos: 680000 },
  { nombreProducto: 'Coca 500', cantidad: 1, precioUnitarioCentavos: 150000 },
];

test('calcula subtotales por línea y el total sin envío', () => {
  const p = armarPedido(lineas);
  assert.equal(p.detalles[0].subtotalCentavos, 1360000); // 2 × 6.800
  assert.equal(p.detalles[1].subtotalCentavos, 150000);
  assert.equal(p.subtotalCentavos, 1510000);
  assert.equal(p.costoEnvioCentavos, 0);
  assert.equal(p.totalCentavos, 1510000);
});

test('suma el costo de envío al total (no al subtotal)', () => {
  const p = armarPedido(lineas, 120000);
  assert.equal(p.subtotalCentavos, 1510000);
  assert.equal(p.costoEnvioCentavos, 120000);
  assert.equal(p.totalCentavos, 1630000);
});

test('conserva el nombre como snapshot de cada línea', () => {
  const p = armarPedido(lineas);
  assert.deepEqual(
    p.detalles.map((d) => d.nombreProducto),
    ['Lomo completo', 'Coca 500'],
  );
});

test('aplica el descuento al total y lo refleja en el armado', () => {
  const p = armarPedido(lineas, 120000, { descuentoCentavos: 100000 });
  assert.equal(p.subtotalCentavos, 1510000);
  assert.equal(p.costoEnvioCentavos, 120000);
  assert.equal(p.descuentoCentavos, 100000);
  assert.equal(p.recargoCentavos, 0);
  assert.equal(p.totalCentavos, 1530000);
});

test('sin ajuste, descuento y recargo quedan en cero', () => {
  const p = armarPedido(lineas);
  assert.equal(p.descuentoCentavos, 0);
  assert.equal(p.recargoCentavos, 0);
});
