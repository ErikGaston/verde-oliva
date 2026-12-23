import test from 'node:test';
import assert from 'node:assert/strict';
import {
  type Rubro,
  reordenar,
  rubrosOrdenados,
  rubrosVisibles,
  siguientePosicion,
} from './rubros';

const base: Rubro[] = [
  { id: 1, nombre: 'Lomos', posicion: 2, activo: true },
  { id: 2, nombre: 'Pizzas', posicion: 1, activo: true },
  { id: 3, nombre: 'Promos', posicion: 3, activo: false },
];

test('rubrosOrdenados ordena por posición', () => {
  assert.deepEqual(rubrosOrdenados(base).map((r) => r.id), [2, 1, 3]);
});

test('rubrosOrdenados desempata por nombre a igual posición', () => {
  const empate: Rubro[] = [
    { id: 1, nombre: 'Bebidas', posicion: 1, activo: true },
    { id: 2, nombre: 'Aderezos', posicion: 1, activo: true },
  ];
  assert.deepEqual(rubrosOrdenados(empate).map((r) => r.nombre), ['Aderezos', 'Bebidas']);
});

test('rubrosVisibles deja solo los activos, ordenados', () => {
  assert.deepEqual(rubrosVisibles(base).map((r) => r.id), [2, 1]);
});

test('siguientePosicion es la máxima + 1', () => {
  assert.equal(siguientePosicion(base), 4);
});

test('siguientePosicion en lista vacía arranca en 1', () => {
  assert.equal(siguientePosicion([]), 1);
});

test('reordenar sube un rubro y renumera 1..n sin huecos', () => {
  // Orden actual: Pizzas(pos1), Lomos(pos2), Promos(pos3). Subir Lomos (id 1).
  const r = reordenar(base, 1, 'subir');
  assert.deepEqual(r.map((x) => [x.id, x.posicion]), [
    [1, 1],
    [2, 2],
    [3, 3],
  ]);
});

test('reordenar baja un rubro', () => {
  const r = reordenar(base, 2, 'bajar'); // Pizzas estaba primero
  assert.deepEqual(r.map((x) => x.id), [1, 2, 3]);
});

test('reordenar en el extremo no cambia el orden, solo renumera', () => {
  const r = reordenar(base, 2, 'subir'); // Pizzas ya es el primero
  assert.deepEqual(r.map((x) => [x.id, x.posicion]), [
    [2, 1],
    [1, 2],
    [3, 3],
  ]);
});

test('reordenar con id inexistente devuelve la lista renumerada', () => {
  const r = reordenar(base, 999, 'subir');
  assert.deepEqual(r.map((x) => x.id), [2, 1, 3]);
});
