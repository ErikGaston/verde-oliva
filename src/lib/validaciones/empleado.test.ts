import assert from 'node:assert/strict';
import { test } from 'node:test';
import { empleadoInputSchema } from './empleado';

test('acepta un empleado válido con PIN de 4 dígitos', () => {
  const r = empleadoInputSchema.safeParse({ nombre: 'Juan', pin: '1234', activo: true });
  assert.ok(r.success);
});

test('rechaza un PIN que no sea de 4 dígitos', () => {
  assert.ok(!empleadoInputSchema.safeParse({ nombre: 'Juan', pin: '123' }).success);
  assert.ok(!empleadoInputSchema.safeParse({ nombre: 'Juan', pin: '12345' }).success);
  assert.ok(!empleadoInputSchema.safeParse({ nombre: 'Juan', pin: 'abcd' }).success);
  assert.ok(!empleadoInputSchema.safeParse({ nombre: 'Juan', pin: '12 4' }).success);
});

test('rechaza nombre vacío o en blanco', () => {
  assert.ok(!empleadoInputSchema.safeParse({ nombre: '   ', pin: '1234' }).success);
});

test('activo por defecto es true', () => {
  const r = empleadoInputSchema.safeParse({ nombre: 'Juan', pin: '1234' });
  assert.ok(r.success);
  assert.equal(r.data.activo, true);
});

test('usuarioId es opcional: acepta null o un id positivo, rechaza <= 0', () => {
  assert.ok(empleadoInputSchema.safeParse({ nombre: 'Juan', pin: '1234', usuarioId: null }).success);
  assert.ok(empleadoInputSchema.safeParse({ nombre: 'Juan', pin: '1234', usuarioId: 5 }).success);
  assert.ok(!empleadoInputSchema.safeParse({ nombre: 'Juan', pin: '1234', usuarioId: -1 }).success);
  assert.ok(!empleadoInputSchema.safeParse({ nombre: 'Juan', pin: '1234', usuarioId: 0 }).success);
});

test('en edición (sin PIN) valida el resto', () => {
  const r = empleadoInputSchema.omit({ pin: true }).safeParse({ nombre: 'Juan', activo: false });
  assert.ok(r.success);
});
