import test from 'node:test';
import assert from 'node:assert/strict';
import {
  agregarItem,
  cambiarCantidad,
  quitarItem,
  totalCarritoCentavos,
} from './carrito';

const prod = { productoId: 1, nombre: 'Lomito', precioUnitarioCentavos: 850000 };

test('agregar un item nuevo', () => {
  const c = agregarItem([], prod);
  assert.equal(c.length, 1);
  assert.equal(c[0].cantidad, 1);
});

test('agregar un item existente suma la cantidad', () => {
  let c = agregarItem([], prod);
  c = agregarItem(c, prod, 2);
  assert.equal(c.length, 1);
  assert.equal(c[0].cantidad, 3);
});

test('cambiarCantidad a 0 quita el item', () => {
  let c = agregarItem([], prod);
  c = cambiarCantidad(c, 1, 0);
  assert.equal(c.length, 0);
});

test('quitarItem saca el producto', () => {
  const c = quitarItem(agregarItem([], prod), 1);
  assert.equal(c.length, 0);
});

test('no muta el carrito original', () => {
  const original = agregarItem([], prod);
  agregarItem(original, prod);
  assert.equal(original[0].cantidad, 1);
});

test('totalCarritoCentavos suma e incluye el envío', () => {
  let c = agregarItem([], prod); // 850000
  c = agregarItem(c, {
    productoId: 2,
    nombre: 'Coca',
    precioUnitarioCentavos: 150000,
  }); // +150000
  assert.equal(totalCarritoCentavos(c), 1000000);
  assert.equal(totalCarritoCentavos(c, 50000), 1050000);
});
