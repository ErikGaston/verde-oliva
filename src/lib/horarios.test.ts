import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aHorarioSemanal,
  avisoCerrado,
  estadoDeAtencion,
  horaAMinutos,
  horariosComoLista,
  jornadaDe,
  minutosAHora,
  textoHorario,
  tramoValido,
  type HorarioSemanal,
  type Tramo,
} from './horarios';

// 20:00 a 00:30 (cruza medianoche), todos los días.
const NOCHE: readonly Tramo[] = [{ abreMin: 20 * 60, cierraMin: 30 }];
const TODOS_LOS_DIAS: HorarioSemanal = { 0: NOCHE, 1: NOCHE, 2: NOCHE, 3: NOCHE, 4: NOCHE, 5: NOCHE, 6: NOCHE };
const SIEMPRE_CERRADO: HorarioSemanal = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };

test('abierto dentro del horario nocturno (23:00 Córdoba)', () => {
  const e = estadoDeAtencion(TODOS_LOS_DIAS, false, new Date('2026-12-22T23:00:00-03:00'));
  assert.equal(e.abierto, true);
  assert.equal(e.detalle, 'Cerramos 00:30');
});

test('abierto en la cola después de medianoche (00:15 Córdoba)', () => {
  const e = estadoDeAtencion(TODOS_LOS_DIAS, false, new Date('2026-12-22T00:15:00-03:00'));
  assert.equal(e.abierto, true);
  assert.equal(e.detalle, 'Cerramos 00:30');
});

test('cerrado al mediodía, avisa la próxima apertura de hoy', () => {
  const e = estadoDeAtencion(TODOS_LOS_DIAS, false, new Date('2026-12-22T15:00:00-03:00'));
  assert.equal(e.abierto, false);
  assert.equal(e.detalle, 'Abrimos hoy 20:00');
});

test('el override "cerrado hoy" gana aunque el horario diga abierto', () => {
  const e = estadoDeAtencion(TODOS_LOS_DIAS, true, new Date('2026-12-22T23:00:00-03:00'));
  assert.equal(e.abierto, false);
  assert.equal(e.detalle, 'Cerrado hoy');
});

test('sin ningún tramo, siempre cerrado', () => {
  const e = estadoDeAtencion(SIEMPRE_CERRADO, false, new Date('2026-12-22T23:00:00-03:00'));
  assert.equal(e.abierto, false);
  assert.equal(e.detalle, 'Cerrado');
});

test('avisoCerrado: undefined si está abierto, sin redundancia si ya dice "Cerrado"', () => {
  assert.equal(avisoCerrado({ abierto: true, titulo: 'Abierto', detalle: 'Cerramos 00:30' }), undefined);
  assert.equal(avisoCerrado({ abierto: false, titulo: 'Cerrado', detalle: 'Cerrado hoy' }), 'Cerrado hoy');
  assert.equal(
    avisoCerrado({ abierto: false, titulo: 'Cerrado', detalle: 'Abrimos hoy 20:00' }),
    'Cerrado · Abrimos hoy 20:00',
  );
});

test('textoHorario resume los días iguales', () => {
  assert.equal(textoHorario(TODOS_LOS_DIAS), 'Todos los días 20:00 a 00:30');
  assert.equal(textoHorario(SIEMPRE_CERRADO), 'Cerrado');
});

test('minutosAHora formatea HH:MM en 24h', () => {
  assert.equal(minutosAHora(0), '00:00');
  assert.equal(minutosAHora(30), '00:30');
  assert.equal(minutosAHora(20 * 60), '20:00');
  assert.equal(minutosAHora(23 * 60 + 59), '23:59');
});

test('horaAMinutos parsea "HH:MM" válidos y rechaza el resto', () => {
  assert.equal(horaAMinutos('00:00'), 0);
  assert.equal(horaAMinutos('20:00'), 1200);
  assert.equal(horaAMinutos('9:05'), 545);
  assert.equal(horaAMinutos('23:59'), 1439);
  assert.equal(horaAMinutos(''), null);
  assert.equal(horaAMinutos('24:00'), null);
  assert.equal(horaAMinutos('12:60'), null);
  assert.equal(horaAMinutos('abc'), null);
});

test('minutosAHora y horaAMinutos son inversas en el día', () => {
  for (const min of [0, 30, 545, 1200, 1439]) {
    assert.equal(horaAMinutos(minutosAHora(min)), min);
  }
});

test('tramoValido acepta tramos en rango (incluso cruzando medianoche) y rechaza iguales/fuera de rango', () => {
  assert.equal(tramoValido({ abreMin: 1200, cierraMin: 30 }), true); // cruza medianoche
  assert.equal(tramoValido({ abreMin: 600, cierraMin: 900 }), true);
  assert.equal(tramoValido({ abreMin: 600, cierraMin: 600 }), false); // iguales
  assert.equal(tramoValido({ abreMin: -1, cierraMin: 600 }), false);
  assert.equal(tramoValido({ abreMin: 600, cierraMin: 1440 }), false);
  assert.equal(tramoValido({ abreMin: 600.5, cierraMin: 900 }), false); // no entero
});

test('la jornada sigue siendo la de ayer hasta las 05:00 de Córdoba', () => {
  // 03:20 UTC = 00:20 en Córdoba del 23 → todavía es la noche del 22.
  assert.equal(jornadaDe(new Date('2026-12-23T03:20:00Z')), '2026-12-22');
  assert.equal(jornadaDe(new Date('2026-12-23T07:59:00Z')), '2026-12-22');
  assert.equal(jornadaDe(new Date('2026-12-23T08:00:00Z')), '2026-12-23');
  assert.equal(jornadaDe(new Date('2026-12-23T23:00:00Z')), '2026-12-23');
});

test('aHorarioSemanal completa los días que falten como cerrados', () => {
  const h = aHorarioSemanal([[], [{ abreMin: 1200, cierraMin: 30 }]]);
  assert.deepEqual(h[1], [{ abreMin: 1200, cierraMin: 30 }]);
  assert.deepEqual(h[6], []);
  assert.deepEqual(horariosComoLista(h)[1], [{ abreMin: 1200, cierraMin: 30 }]);
  assert.equal(horariosComoLista(h).length, 7);
});
