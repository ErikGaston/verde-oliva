import test from 'node:test';
import assert from 'node:assert/strict';
import { zonaInputSchema } from './zona';

test('acepta una zona válida (activa por defecto)', () => {
  const r = zonaInputSchema.parse({ nombre: 'Centro', costoEnvioCentavos: 120000 });
  assert.equal(r.nombre, 'Centro');
  assert.equal(r.costoEnvioCentavos, 120000);
  assert.equal(r.activa, true);
});

test('acepta costo cero (envío gratis)', () => {
  const r = zonaInputSchema.parse({ nombre: 'Retira', costoEnvioCentavos: 0 });
  assert.equal(r.costoEnvioCentavos, 0);
});

test('rechaza nombre vacío o en blanco', () => {
  assert.throws(() => zonaInputSchema.parse({ nombre: '   ', costoEnvioCentavos: 100 }));
});

test('rechaza costo negativo', () => {
  assert.throws(() => zonaInputSchema.parse({ nombre: 'Lejos', costoEnvioCentavos: -100 }));
});

test('rechaza costo no entero (debe estar en centavos)', () => {
  assert.throws(() => zonaInputSchema.parse({ nombre: 'Centro', costoEnvioCentavos: 120.5 }));
});
