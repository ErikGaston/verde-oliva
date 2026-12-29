import test from 'node:test';
import assert from 'node:assert/strict';
import { telefonoLegible } from './telefono';

test('muestra el celular con el corte según el área', () => {
  assert.equal(telefonoLegible('5493513881552'), '351 388-1552');
  assert.equal(telefonoLegible('5491155550100'), '11 5555-0100');
  assert.equal(telefonoLegible('5493543550100'), '3543 55-0100');
});

test('un número que no es celular argentino sale con +', () => {
  assert.equal(telefonoLegible('59899123456'), '+59899123456');
});
