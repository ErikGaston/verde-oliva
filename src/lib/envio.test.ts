import test from 'node:test';
import assert from 'node:assert/strict';
import { faltaParaMinimo, resolverEnvio } from './envio';

const zonas = [
  { id: 1, nombre: 'Norte', costoEnvioCentavos: 100000 },
  { id: 2, nombre: 'Sur', costoEnvioCentavos: 0 },
];

test('el que retira no paga envío, aunque haya elegido una zona antes', () => {
  assert.deepEqual(resolverEnvio(false, zonas, 1), { tipo: 'retira', costoCentavos: 0 });
});

test('el costo sale de la zona elegida', () => {
  assert.deepEqual(resolverEnvio(true, zonas, 1), { tipo: 'zona', costoCentavos: 100000, nombre: 'Norte' });
  assert.deepEqual(resolverEnvio(true, zonas, 2), { tipo: 'zona', costoCentavos: 0, nombre: 'Sur' });
});

test('sin zona elegida, o si ya no existe, falta elegirla', () => {
  assert.equal(resolverEnvio(true, zonas, null).tipo, 'falta-zona');
  assert.equal(resolverEnvio(true, zonas, 99).tipo, 'falta-zona');
});

test('sin zonas cargadas el envío queda a confirmar, sin inventar un monto', () => {
  assert.deepEqual(resolverEnvio(true, [], null), { tipo: 'a-confirmar', costoCentavos: 0 });
});

test('el mínimo aplica solo a envíos', () => {
  assert.equal(faltaParaMinimo(true, 800000, 1000000), 200000);
  assert.equal(faltaParaMinimo(true, 1000000, 1000000), 0);
  assert.equal(faltaParaMinimo(false, 1, 1000000), 0);
  assert.equal(faltaParaMinimo(true, 1, 0), 0);
});
