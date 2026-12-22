import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoCerrado, estadoDeAtencion, textoHorario, type HorarioSemanal, type Tramo } from './horarios';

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
