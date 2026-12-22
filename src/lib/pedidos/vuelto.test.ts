import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularVuelto, pagoSuficiente } from './vuelto';

test('calcula el vuelto cuando paga de más', () => {
  // total $8.000, paga con $10.000 → vuelto $2.000
  assert.equal(calcularVuelto(800000, 1000000), 200000);
});

test('vuelto cero cuando paga justo', () => {
  assert.equal(calcularVuelto(800000, 800000), 0);
});

test('vuelto cero (no negativo) cuando el pago no alcanza', () => {
  assert.equal(calcularVuelto(800000, 500000), 0);
});

test('pagoSuficiente distingue alcanza / no alcanza / justo', () => {
  assert.equal(pagoSuficiente(800000, 1000000), true);
  assert.equal(pagoSuficiente(800000, 800000), true);
  assert.equal(pagoSuficiente(800000, 500000), false);
});
