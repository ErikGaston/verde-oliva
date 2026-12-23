import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatearHoras, type MarcaEmpleado, reporteDeHoras } from './reporte-horas';

function me(empleadoId: number, tipo: 'entrada' | 'salida', iso: string): MarcaEmpleado {
  return { empleadoId, tipo, momento: new Date(iso) };
}

test('suma el total del mes de un empleado', () => {
  const marcas = [
    me(1, 'entrada', '2026-12-05T10:00:00-03:00'),
    me(1, 'salida', '2026-12-05T14:00:00-03:00'),
  ];
  const r = reporteDeHoras(marcas, [{ id: 1, nombre: 'Gabi' }], 2026, 12);
  assert.equal(r[0].totalMinutos, 240);
  assert.equal(r[0].dias.length, 1);
});

test('deja fuera las marcas de otro mes', () => {
  const marcas = [
    me(1, 'entrada', '2026-11-30T20:00:00-03:00'),
    me(1, 'salida', '2026-11-30T23:00:00-03:00'),
    me(1, 'entrada', '2026-12-01T18:00:00-03:00'),
    me(1, 'salida', '2026-12-01T22:00:00-03:00'),
  ];
  const r = reporteDeHoras(marcas, [{ id: 1, nombre: 'Gabi' }], 2026, 12);
  assert.equal(r[0].totalMinutos, 240); // solo diciembre
  assert.equal(r[0].dias.length, 1);
});

test('un turno que cruza medianoche cuenta como una jornada, en el día de la entrada', () => {
  const marcas = [
    me(1, 'entrada', '2026-12-10T22:00:00-03:00'),
    me(1, 'salida', '2026-12-11T01:00:00-03:00'),
  ];
  const r = reporteDeHoras(marcas, [{ id: 1, nombre: 'Gabi' }], 2026, 12);
  assert.equal(r[0].totalMinutos, 180);
  assert.equal(r[0].dias.length, 1);
  assert.equal(r[0].dias[0].dia, '2026-12-10');
});

test('incluye a los empleados que no ficharon, con total 0', () => {
  const marcas = [
    me(1, 'entrada', '2026-12-05T10:00:00-03:00'),
    me(1, 'salida', '2026-12-05T14:00:00-03:00'),
  ];
  const r = reporteDeHoras(marcas, [{ id: 1, nombre: 'A' }, { id: 2, nombre: 'B' }], 2026, 12);
  assert.equal(r.length, 2);
  assert.equal(r[1].totalMinutos, 0);
  assert.equal(r[1].dias.length, 0);
});

test('agrupa varios días y los ordena', () => {
  const marcas = [
    me(1, 'entrada', '2026-12-05T18:00:00-03:00'),
    me(1, 'salida', '2026-12-05T22:00:00-03:00'),
    me(1, 'entrada', '2026-12-03T18:00:00-03:00'),
    me(1, 'salida', '2026-12-03T23:00:00-03:00'),
  ];
  const r = reporteDeHoras(marcas, [{ id: 1, nombre: 'A' }], 2026, 12);
  assert.equal(r[0].dias.length, 2);
  assert.equal(r[0].dias[0].dia, '2026-12-03');
  assert.equal(r[0].totalMinutos, 240 + 300);
});

test('formatearHoras arma "Xh YYm"', () => {
  assert.equal(formatearHoras(545), '9h 05m');
  assert.equal(formatearHoras(60), '1h 00m');
  assert.equal(formatearHoras(0), '0h 00m');
});
