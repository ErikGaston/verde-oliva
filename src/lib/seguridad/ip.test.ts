import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ipDeCliente } from './ip';

test('toma la primera IP de x-forwarded-for', () => {
  const h = new Headers({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1, 10.0.0.2' });
  assert.equal(ipDeCliente(h), '203.0.113.7');
});

test('recorta espacios de la IP reenviada', () => {
  const h = new Headers({ 'x-forwarded-for': '  203.0.113.7  ' });
  assert.equal(ipDeCliente(h), '203.0.113.7');
});

test('cae a x-real-ip si no hay x-forwarded-for', () => {
  const h = new Headers({ 'x-real-ip': '198.51.100.9' });
  assert.equal(ipDeCliente(h), '198.51.100.9');
});

test('sin ningún header de IP devuelve "desconocida"', () => {
  assert.equal(ipDeCliente(new Headers()), 'desconocida');
});

test('x-forwarded-for vacío no rompe: cae a desconocida', () => {
  const h = new Headers({ 'x-forwarded-for': '' });
  assert.equal(ipDeCliente(h), 'desconocida');
});
