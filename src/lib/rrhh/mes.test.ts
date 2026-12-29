import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leerMes, mesCordoba, moverMes } from './mes';

const DIC = { anio: 2026, mes: 12 };

test('mesCordoba usa la hora de Córdoba, no UTC', () => {
  assert.deepEqual(mesCordoba(new Date('2027-01-01T02:00:00Z')), DIC);
});

test('moverMes rota el año en los bordes', () => {
  assert.deepEqual(moverMes(DIC, 1), { anio: 2027, mes: 1 });
  assert.deepEqual(moverMes({ anio: 2027, mes: 1 }, -1), DIC);
  assert.deepEqual(moverMes(DIC, -1), { anio: 2026, mes: 11 });
});

test('leerMes toma la URL y completa con el mes actual lo que no sirve', () => {
  assert.deepEqual(leerMes({ anio: '2025', mes: '3' }, DIC), { anio: 2025, mes: 3 });
  assert.deepEqual(leerMes({}, DIC), DIC);
  assert.deepEqual(leerMes({ anio: '2025', mes: '13' }, DIC), { anio: 2025, mes: 12 });
  assert.deepEqual(leerMes({ anio: 'x', mes: ['2', '5'] }, DIC), { anio: 2026, mes: 2 });
});
