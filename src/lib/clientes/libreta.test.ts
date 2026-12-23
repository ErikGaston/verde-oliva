import test from 'node:test';
import assert from 'node:assert/strict';
import { armarLibreta, buscarClientePorTelefono, normalizarTelefono } from './libreta';
import type { PedidoCliente } from './libreta';

const pedidos: PedidoCliente[] = [
  // Mismo teléfono (distinto formato), el más reciente manda nombre/dirección:
  { clienteNombre: 'Carla M.', clienteTelefono: '351 555 1212', direccion: 'Calle Vieja 1', fecha: new Date('2026-12-10T20:00:00-03:00') },
  { clienteNombre: 'Carla Medina', clienteTelefono: '3515551212', direccion: 'Bv. Los Granados 1180', fecha: new Date('2026-12-18T20:00:00-03:00') },
  { clienteNombre: 'Diego', clienteTelefono: '351 444-9999', direccion: null, fecha: new Date('2026-12-12T20:00:00-03:00') },
  // Se ignoran: sin teléfono, sin nombre, teléfono vacío.
  { clienteNombre: 'Mostrador', clienteTelefono: null, direccion: null, fecha: new Date('2026-12-15T20:00:00-03:00') },
  { clienteNombre: null, clienteTelefono: '351 777 7777', direccion: 'Algo', fecha: new Date('2026-12-16T20:00:00-03:00') },
  { clienteNombre: 'Sin tel', clienteTelefono: '   ', direccion: null, fecha: new Date('2026-12-17T20:00:00-03:00') },
];

test('normaliza el teléfono a solo dígitos', () => {
  assert.equal(normalizarTelefono('351 555-1212'), '3515551212');
  assert.equal(normalizarTelefono('  '), '');
});

test('arma la libreta agrupando por teléfono; el pedido más reciente manda', () => {
  const libreta = armarLibreta(pedidos);
  assert.equal(libreta.length, 2); // Carla y Diego (los otros 3 se ignoran)

  const carla = libreta.find((c) => c.telefono === '3515551212');
  assert.ok(carla);
  assert.equal(carla.nombre, 'Carla Medina'); // del pedido más reciente
  assert.equal(carla.direccion, 'Bv. Los Granados 1180');
  assert.equal(carla.pedidos, 2);

  const diego = libreta.find((c) => c.telefono === '3514449999');
  assert.ok(diego);
  assert.equal(diego.direccion, null);
  assert.equal(diego.pedidos, 1);
});

test('ordena por visto más reciente primero', () => {
  const libreta = armarLibreta(pedidos);
  assert.deepEqual(libreta.map((c) => c.nombre), ['Carla Medina', 'Diego']); // 18/12 antes que 12/12
});

test('busca por teléfono exacto, sin importar el formato', () => {
  const libreta = armarLibreta(pedidos);
  assert.equal(buscarClientePorTelefono('351 555 1212', libreta)?.nombre, 'Carla Medina');
  assert.equal(buscarClientePorTelefono('3515551212', libreta)?.nombre, 'Carla Medina');
  assert.equal(buscarClientePorTelefono('3514449999', libreta)?.nombre, 'Diego');
});

test('sin match o teléfono vacío devuelve null', () => {
  const libreta = armarLibreta(pedidos);
  assert.equal(buscarClientePorTelefono('999', libreta), null);
  assert.equal(buscarClientePorTelefono('', libreta), null);
  assert.equal(buscarClientePorTelefono('   ', libreta), null);
});
