import test from 'node:test';
import assert from 'node:assert/strict';
import { adicionalInputSchema } from './adicional';

test('acepta un adicional válido', () => {
  const r = adicionalInputSchema.safeParse({
    nombre: 'Cheddar',
    precioCentavos: 500,
  });
  assert.equal(r.success, true);
});

test('activo es true por default', () => {
  const r = adicionalInputSchema.parse({ nombre: 'Huevo', precioCentavos: 400 });
  assert.equal(r.activo, true);
});

test('recorta el nombre y rechaza el vacío', () => {
  assert.equal(
    adicionalInputSchema.safeParse({ nombre: '   ', precioCentavos: 500 }).success,
    false,
  );
});

test('rechaza precio negativo', () => {
  assert.equal(
    adicionalInputSchema.safeParse({ nombre: 'Cheddar', precioCentavos: -1 })
      .success,
    false,
  );
});

test('rechaza precio no entero (debe estar en centavos)', () => {
  assert.equal(
    adicionalInputSchema.safeParse({ nombre: 'Cheddar', precioCentavos: 10.5 })
      .success,
    false,
  );
});
