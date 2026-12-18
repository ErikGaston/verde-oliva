import test from 'node:test';
import assert from 'node:assert/strict';
import { productoInputSchema } from './producto';

test('acepta un producto válido (disponible por defecto)', () => {
  const r = productoInputSchema.safeParse({ nombre: 'Lomito', precioCentavos: 850000 });
  assert.equal(r.success, true);
  assert.equal(r.success && r.data.disponible, true);
});

test('rechaza precio cero o negativo', () => {
  assert.equal(
    productoInputSchema.safeParse({ nombre: 'X', precioCentavos: 0 }).success,
    false,
  );
  assert.equal(
    productoInputSchema.safeParse({ nombre: 'X', precioCentavos: -5 }).success,
    false,
  );
});

test('rechaza precio no entero (debe estar en centavos)', () => {
  assert.equal(
    productoInputSchema.safeParse({ nombre: 'X', precioCentavos: 10.5 }).success,
    false,
  );
});

test('rechaza nombre vacío o en blanco', () => {
  assert.equal(
    productoInputSchema.safeParse({ nombre: '   ', precioCentavos: 1000 }).success,
    false,
  );
});
