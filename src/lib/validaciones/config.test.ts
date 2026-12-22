import { test } from 'node:test';
import assert from 'node:assert/strict';
import { configLocalInputSchema } from './config';

const base = {
  nombre: 'Verde Oliva',
  direccion: 'Mi Valle Golf, Córdoba',
  whatsapp: '5493515550100',
  minimoPedidoCentavos: 0,
  cerradoHoy: false,
};

test('acepta una configuración válida', () => {
  assert.equal(configLocalInputSchema.safeParse(base).success, true);
});

test('rechaza nombre vacío o en blanco', () => {
  assert.equal(configLocalInputSchema.safeParse({ ...base, nombre: '   ' }).success, false);
});

test('rechaza dirección vacía', () => {
  assert.equal(configLocalInputSchema.safeParse({ ...base, direccion: '' }).success, false);
});

test('rechaza WhatsApp con no-dígitos o muy corto', () => {
  assert.equal(configLocalInputSchema.safeParse({ ...base, whatsapp: '351-555-0100' }).success, false);
  assert.equal(configLocalInputSchema.safeParse({ ...base, whatsapp: '123' }).success, false);
});

test('rechaza mínimo negativo o no entero', () => {
  assert.equal(configLocalInputSchema.safeParse({ ...base, minimoPedidoCentavos: -100 }).success, false);
  assert.equal(configLocalInputSchema.safeParse({ ...base, minimoPedidoCentavos: 10.5 }).success, false);
});

test('cerradoHoy toma false por defecto si no viene', () => {
  const sinToggle = {
    nombre: base.nombre,
    direccion: base.direccion,
    whatsapp: base.whatsapp,
    minimoPedidoCentavos: base.minimoPedidoCentavos,
  };
  const r = configLocalInputSchema.safeParse(sinToggle);
  assert.equal(r.success, true);
  if (r.success) assert.equal(r.data.cerradoHoy, false);
});
