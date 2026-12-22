import test from 'node:test';
import assert from 'node:assert/strict';
import { credencialesSchema, usuarioInputSchema } from './usuario';

test('acepta un usuario válido (rol operador por defecto)', () => {
  const r = usuarioInputSchema.parse({
    nombre: 'Gabi',
    email: 'Gabi@VerdeOliva.com',
    password: 'cocina2026',
  });
  assert.equal(r.nombre, 'Gabi');
  assert.equal(r.email, 'gabi@verdeoliva.com'); // normaliza a minúsculas
  assert.equal(r.rol, 'operador');
});

test('rechaza email inválido', () => {
  assert.throws(() =>
    usuarioInputSchema.parse({ nombre: 'Gabi', email: 'no-es-mail', password: 'cocina2026' }),
  );
});

test('rechaza contraseña corta (menos de 8)', () => {
  assert.throws(() =>
    usuarioInputSchema.parse({ nombre: 'Gabi', email: 'gabi@verdeoliva.com', password: 'corta' }),
  );
});

test('rechaza rol inválido', () => {
  assert.throws(() =>
    usuarioInputSchema.parse({
      nombre: 'Gabi',
      email: 'gabi@verdeoliva.com',
      password: 'cocina2026',
      rol: 'superadmin',
    }),
  );
});

test('credenciales: exige email con formato y password presente', () => {
  const r = credencialesSchema.parse({ email: 'gabi@verdeoliva.com', password: 'x' });
  assert.equal(r.email, 'gabi@verdeoliva.com');
  assert.throws(() => credencialesSchema.parse({ email: 'gabi@verdeoliva.com', password: '' }));
});
