import test from 'node:test';
import assert from 'node:assert/strict';
import {
  diaCordoba,
  esDia,
  formatearFechaCordoba,
  formatearFechaHoraCordoba,
  horaCordoba,
  inicioDiaCordoba,
  sumarDias,
} from './fechas';

// Córdoba es UTC-3. Un instante UTC se presenta en hora local, no en UTC.

test('formatea fecha y hora en zona Córdoba', () => {
  // 23:30 UTC → 20:30 en Córdoba, mismo día
  const d = new Date('2026-12-22T23:30:00Z');
  assert.equal(formatearFechaHoraCordoba(d), '22/12/2026 20:30');
  assert.equal(formatearFechaCordoba(d), '22/12/2026');
});

test('respeta la zona en el cruce de medianoche (no usa UTC)', () => {
  // 02:00 UTC del 22 → 23:00 del 21 en Córdoba
  const d = new Date('2026-12-22T02:00:00Z');
  assert.equal(formatearFechaCordoba(d), '21/12/2026');
  assert.equal(formatearFechaHoraCordoba(d), '21/12/2026 23:00');
});

test('día local en Córdoba como yyyy-mm-dd', () => {
  assert.equal(diaCordoba(new Date('2026-12-22T23:30:00Z')), '2026-12-22');
  // cruce de medianoche: 02:00 UTC del 22 → 21/12 en Córdoba
  assert.equal(diaCordoba(new Date('2026-12-22T02:00:00Z')), '2026-12-21');
});

test('hora local en Córdoba (0-23), con guarda de medianoche', () => {
  // 23:30 UTC → 20 h en Córdoba
  assert.equal(horaCordoba(new Date('2026-12-22T23:30:00Z')), 20);
  // 03:00 UTC → 00 h en Córdoba (no "24")
  assert.equal(horaCordoba(new Date('2026-12-22T03:00:00Z')), 0);
});

test('esDia acepta días reales y rechaza el resto', () => {
  assert.equal(esDia('2026-12-22'), true);
  assert.equal(esDia('2028-02-29'), true);
  assert.equal(esDia('2026-02-29'), false);
  assert.equal(esDia('2026-13-01'), false);
  assert.equal(esDia('22/12/2026'), false);
  assert.equal(esDia(''), false);
});

test('el día de Córdoba arranca a las 03:00 UTC', () => {
  assert.equal(inicioDiaCordoba('2026-12-22').toISOString(), '2026-12-22T03:00:00.000Z');
  assert.equal(diaCordoba(inicioDiaCordoba('2026-12-22')), '2026-12-22');
});

test('sumarDias cruza meses y años', () => {
  assert.equal(sumarDias('2026-12-31', 1), '2027-01-01');
  assert.equal(sumarDias('2027-03-01', -1), '2027-02-28');
});
