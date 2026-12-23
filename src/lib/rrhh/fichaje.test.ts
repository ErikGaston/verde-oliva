import assert from 'node:assert/strict';
import { test } from 'node:test';
import { derivarJornadas, type Marca, proximaAccion, totalMinutos } from './fichaje';

function m(tipo: 'entrada' | 'salida', hhmm: string): Marca {
  return { tipo, momento: new Date(`2026-12-22T${hhmm}:00-03:00`) };
}

test('empareja una jornada cerrada y calcula los minutos', () => {
  const j = derivarJornadas([m('entrada', '18:00'), m('salida', '22:30')]);
  assert.equal(j.length, 1);
  assert.equal(j[0].salida !== null, true);
  assert.equal(j[0].minutos, 270);
});

test('ordena marcas desordenadas antes de emparejar', () => {
  const j = derivarJornadas([m('salida', '22:00'), m('entrada', '18:00')]);
  assert.equal(j.length, 1);
  assert.equal(j[0].minutos, 240);
});

test('entrada sin salida queda como jornada abierta', () => {
  const j = derivarJornadas([m('entrada', '18:00')]);
  assert.equal(j.length, 1);
  assert.equal(j[0].salida, null);
  assert.equal(j[0].minutos, null);
});

test('dos entradas seguidas: la primera queda abierta, la segunda abre otra', () => {
  const j = derivarJornadas([m('entrada', '18:00'), m('entrada', '19:00'), m('salida', '22:00')]);
  assert.equal(j.length, 2);
  assert.equal(j[0].salida, null); // 18:00 quedó abierta (olvido de salida)
  assert.equal(j[1].minutos, 180); // 19:00 → 22:00
});

test('salida huérfana (sin entrada) se ignora', () => {
  const j = derivarJornadas([m('salida', '22:00')]);
  assert.equal(j.length, 0);
});

test('dos jornadas cerradas en el día', () => {
  const j = derivarJornadas([
    m('entrada', '10:00'),
    m('salida', '14:00'),
    m('entrada', '18:00'),
    m('salida', '22:00'),
  ]);
  assert.equal(j.length, 2);
  assert.equal(totalMinutos(j), 240 + 240);
});

test('totalMinutos ignora las jornadas abiertas', () => {
  const j = derivarJornadas([m('entrada', '10:00'), m('salida', '12:00'), m('entrada', '18:00')]);
  assert.equal(totalMinutos(j), 120);
});

test('proximaAccion: sin marcas es entrada', () => {
  assert.equal(proximaAccion([]), 'entrada');
});

test('proximaAccion: si la última fue entrada, corresponde salida', () => {
  assert.equal(proximaAccion([m('entrada', '18:00')]), 'salida');
});

test('proximaAccion: si la última fue salida, corresponde entrada', () => {
  assert.equal(proximaAccion([m('entrada', '18:00'), m('salida', '22:00')]), 'entrada');
});
