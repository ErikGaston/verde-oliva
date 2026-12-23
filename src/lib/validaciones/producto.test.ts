import test from 'node:test';
import assert from 'node:assert/strict';
import { productoInputSchema } from './producto';

test('acepta un producto válido (disponible por defecto)', () => {
  const r = productoInputSchema.safeParse({ nombre: 'Lomito', precioCentavos: 850000, rubroId: 1 });
  assert.equal(r.success, true);
  assert.equal(r.success && r.data.disponible, true);
});

test('acepta rubroId null (producto sin rubro)', () => {
  const r = productoInputSchema.safeParse({ nombre: 'Lomito', precioCentavos: 850000, rubroId: null });
  assert.equal(r.success, true);
});

test('rechaza rubroId inválido (0 o negativo)', () => {
  assert.equal(
    productoInputSchema.safeParse({ nombre: 'X', precioCentavos: 1000, rubroId: 0 }).success,
    false,
  );
});

test('rechaza precio cero o negativo', () => {
  assert.equal(
    productoInputSchema.safeParse({ nombre: 'X', precioCentavos: 0, rubroId: null }).success,
    false,
  );
  assert.equal(
    productoInputSchema.safeParse({ nombre: 'X', precioCentavos: -5, rubroId: null }).success,
    false,
  );
});

test('rechaza precio no entero (debe estar en centavos)', () => {
  assert.equal(
    productoInputSchema.safeParse({ nombre: 'X', precioCentavos: 10.5, rubroId: null }).success,
    false,
  );
});

test('rechaza nombre vacío o en blanco', () => {
  assert.equal(
    productoInputSchema.safeParse({ nombre: '   ', precioCentavos: 1000, rubroId: null }).success,
    false,
  );
});
