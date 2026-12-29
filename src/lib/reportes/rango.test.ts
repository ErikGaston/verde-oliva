import test from 'node:test';
import assert from 'node:assert/strict';
import { leerRango, mismoRango, rangosRapidos } from './rango';

test('rangos rápidos: hoy, mes en curso y mes pasado completo', () => {
  assert.deepEqual(rangosRapidos('2026-12-22'), {
    hoy: { desde: '2026-12-22', hasta: '2026-12-22' },
    mes: { desde: '2026-12-01', hasta: '2026-12-22' },
    pasado: { desde: '2026-11-01', hasta: '2026-11-30' },
  });
});

test('en enero, el mes pasado es diciembre del año anterior', () => {
  assert.deepEqual(rangosRapidos('2027-01-05').pasado, { desde: '2026-12-01', hasta: '2026-12-31' });
});

test('sin fechas válidas en la URL se usa el mes en curso', () => {
  const mes = { desde: '2026-12-01', hasta: '2026-12-22' };
  assert.deepEqual(leerRango(null, null, '2026-12-22'), mes);
  assert.deepEqual(leerRango('2026-12-01', null, '2026-12-22'), mes);
  assert.deepEqual(leerRango('2026-02-31', '2026-03-01', '2026-12-22'), mes);
});

test('un rango cruzado se da vuelta', () => {
  assert.deepEqual(leerRango('2026-12-20', '2026-12-10', '2026-12-22'), {
    desde: '2026-12-10',
    hasta: '2026-12-20',
  });
});

test('mismoRango compara las dos puntas', () => {
  const r = { desde: '2026-12-01', hasta: '2026-12-02' };
  assert.equal(mismoRango(r, { ...r }), true);
  assert.equal(mismoRango(r, { ...r, hasta: '2026-12-03' }), false);
});
