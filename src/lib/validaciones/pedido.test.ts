import test from 'node:test';
import assert from 'node:assert/strict';
import { pedidoInputSchema } from './pedido';

const lineaOk = {
  nombreProducto: 'Lomo completo',
  cantidad: 1,
  precioUnitarioCentavos: 680000,
};

test('acepta un pedido de mostrador que retira (sin envío)', () => {
  const r = pedidoInputSchema.parse({
    origen: 'mostrador',
    formaPago: 'efectivo',
    lineas: [lineaOk],
  });
  assert.equal(r.origen, 'mostrador');
  assert.equal(r.entregaDomicilio, false);
  assert.equal(r.lineas.length, 1);
});

test('acepta un envío con dirección y zona', () => {
  const r = pedidoInputSchema.parse({
    origen: 'whatsapp',
    formaPago: 'efectivo',
    entregaDomicilio: true,
    direccion: 'Aguaribay 61',
    zonaEnvioId: 3,
    lineas: [lineaOk],
  });
  assert.equal(r.entregaDomicilio, true);
  assert.equal(r.zonaEnvioId, 3);
});

test('rechaza un pedido sin ítems', () => {
  assert.throws(() =>
    pedidoInputSchema.parse({ origen: 'mostrador', lineas: [] }),
  );
});

test('rechaza un envío sin dirección', () => {
  assert.throws(() =>
    pedidoInputSchema.parse({
      origen: 'telefono',
      entregaDomicilio: true,
      zonaEnvioId: 1,
      lineas: [lineaOk],
    }),
  );
});

test('rechaza un envío sin zona', () => {
  assert.throws(() =>
    pedidoInputSchema.parse({
      origen: 'telefono',
      entregaDomicilio: true,
      direccion: 'San Martín 123',
      lineas: [lineaOk],
    }),
  );
});

test('rechaza un origen inválido', () => {
  assert.throws(() =>
    pedidoInputSchema.parse({ origen: 'app', lineas: [lineaOk] }),
  );
});

test('rechaza una cantidad cero o negativa', () => {
  assert.throws(() =>
    pedidoInputSchema.parse({
      origen: 'mostrador',
      lineas: [{ ...lineaOk, cantidad: 0 }],
    }),
  );
});
