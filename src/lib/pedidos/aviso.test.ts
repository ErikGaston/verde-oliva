import test from 'node:test';
import assert from 'node:assert/strict';
import { hayPedidoNuevo } from './aviso';

test('detecta un id nuevo en la cola', () => {
  assert.equal(hayPedidoNuevo([1, 2, 3], [1, 2, 3, 4]), true);
});

test('sin cambios no hay pedido nuevo', () => {
  assert.equal(hayPedidoNuevo([1, 2, 3], [1, 2, 3]), false);
});

test('reordenar los mismos ids no cuenta como nuevo', () => {
  assert.equal(hayPedidoNuevo([1, 2, 3], [3, 1, 2]), false);
});

test('entra uno y sale otro: el que entra es nuevo', () => {
  // la cantidad queda igual (3) pero el id 9 no estaba antes
  assert.equal(hayPedidoNuevo([1, 2, 3], [2, 3, 9]), true);
});

test('cola vacía que recibe el primer pedido', () => {
  assert.equal(hayPedidoNuevo([], [1]), true);
});

test('la cola se vacía: no hay pedido nuevo', () => {
  assert.equal(hayPedidoNuevo([1, 2], []), false);
});
