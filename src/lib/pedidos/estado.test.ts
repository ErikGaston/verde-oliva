import test from 'node:test';
import assert from 'node:assert/strict';
import {
  esEstadoFinal,
  puedeAvanzar,
  puedeCancelar,
  puedeEditar,
  puedeTransicionar,
  siguienteEstado,
} from './estado';

test('retira (default): en_preparacion → listo → entregado (saltea en_camino)', () => {
  assert.equal(siguienteEstado('en_preparacion'), 'listo');
  assert.equal(siguienteEstado('listo'), 'entregado');
  assert.equal(siguienteEstado('entregado'), null);
});

test('envío: en_preparacion → listo → en_camino → entregado', () => {
  assert.equal(siguienteEstado('en_preparacion', true), 'listo');
  assert.equal(siguienteEstado('listo', true), 'en_camino');
  assert.equal(siguienteEstado('en_camino', true), 'entregado');
  assert.equal(siguienteEstado('en_camino'), 'entregado'); // en_camino siempre va a entregado
  assert.equal(siguienteEstado('entregado', true), null);
});

test('en_camino no es estado final; se puede editar y cancelar', () => {
  assert.equal(esEstadoFinal('en_camino'), false);
  assert.equal(puedeEditar('en_camino'), true);
  assert.equal(puedeCancelar('en_camino'), true);
});

test('la bifurcación de "listo" respeta envío vs retira', () => {
  assert.equal(puedeTransicionar('listo', 'en_camino', true), true); // envío
  assert.equal(puedeTransicionar('listo', 'entregado', true), false); // envío no saltea
  assert.equal(puedeTransicionar('listo', 'entregado'), true); // retira va directo
  assert.equal(puedeTransicionar('listo', 'en_camino'), false); // retira no tiene en_camino
  assert.equal(puedeAvanzar('en_camino'), true);
});

test('entregado y cancelado son estados finales', () => {
  assert.equal(esEstadoFinal('entregado'), true);
  assert.equal(esEstadoFinal('cancelado'), true);
  assert.equal(esEstadoFinal('en_preparacion'), false);
  assert.equal(esEstadoFinal('listo'), false);
});

test('solo es válida la transición al siguiente estado del ciclo', () => {
  assert.equal(puedeTransicionar('en_preparacion', 'listo'), true);
  assert.equal(puedeTransicionar('en_preparacion', 'entregado'), false); // no se saltea
  assert.equal(puedeTransicionar('listo', 'en_preparacion'), false); // no retrocede
  assert.equal(puedeAvanzar('entregado'), false);
});

test('se edita y se cancela solo si no está en estado final', () => {
  assert.equal(puedeEditar('en_preparacion'), true);
  assert.equal(puedeEditar('listo'), true);
  assert.equal(puedeEditar('entregado'), false);
  assert.equal(puedeEditar('cancelado'), false);

  assert.equal(puedeCancelar('en_preparacion'), true);
  assert.equal(puedeCancelar('listo'), true);
  assert.equal(puedeCancelar('entregado'), false);
  assert.equal(puedeCancelar('cancelado'), false);
});
