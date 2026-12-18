import test from 'node:test';
import assert from 'node:assert/strict';
import { centavosAPesos, pesosACentavos, precioCorto } from './dinero';

test('pesosACentavos desde number', () => {
  assert.equal(pesosACentavos(1500.5), 150050);
  assert.equal(pesosACentavos(1500), 150000);
  assert.equal(pesosACentavos(0), 0);
});

test('pesosACentavos desde string es-AR', () => {
  assert.equal(pesosACentavos('1.500,50'), 150050);
  assert.equal(pesosACentavos('1500,5'), 150050);
  assert.equal(pesosACentavos('  2.000  '), 200000);
});

test('pesosACentavos redondea a centavos', () => {
  assert.equal(pesosACentavos(10.999), 1100);
});

test('pesosACentavos rechaza texto inválido', () => {
  assert.throws(() => pesosACentavos('abc'));
});

test('centavosAPesos formatea en es-AR', () => {
  assert.equal(centavosAPesos(150050), '$ 1.500,50');
  assert.equal(centavosAPesos(0), '$ 0,00');
  assert.equal(centavosAPesos(5), '$ 0,05');
  assert.equal(centavosAPesos(1234567), '$ 12.345,67');
});

test('precioCorto omite los decimales cuando el monto es entero', () => {
  assert.equal(precioCorto(680000), '$6.800');
  assert.equal(precioCorto(730050), '$7.300,50');
  assert.equal(precioCorto(0), '$0');
});
