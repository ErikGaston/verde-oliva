import test from 'node:test';
import assert from 'node:assert/strict';
import { aplicarAumento } from './aumento';

test('aumento por monto fijo suma los centavos', () => {
  // $6.800 + $500 = $7.300
  assert.equal(aplicarAumento(680000, { tipo: 'monto', montoCentavos: 50000 }), 730000);
});

test('aumento por porcentaje', () => {
  // $6.800 + 10% = $7.480
  assert.equal(aplicarAumento(680000, { tipo: 'porcentaje', porcentaje: 10 }), 748000);
});

test('porcentaje redondea al centavo', () => {
  // 12345 * 1.1 = 13579.5 → 13580
  assert.equal(aplicarAumento(12345, { tipo: 'porcentaje', porcentaje: 10 }), 13580);
});

test('porcentaje cero deja el precio igual', () => {
  assert.equal(aplicarAumento(680000, { tipo: 'porcentaje', porcentaje: 0 }), 680000);
});
