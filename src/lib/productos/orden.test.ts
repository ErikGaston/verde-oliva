import test from 'node:test';
import assert from 'node:assert/strict';
import { productosPorPosicion, reordenarProducto } from './orden';

interface P {
  id: number;
  nombre: string;
  posicion: number;
  rubroId: number | null;
}

const productos: P[] = [
  { id: 1, nombre: 'Lomo completo', posicion: 1, rubroId: 1 },
  { id: 2, nombre: 'Lomo simple', posicion: 2, rubroId: 1 },
  { id: 3, nombre: 'Lomo a caballo', posicion: 3, rubroId: 1 },
  { id: 4, nombre: 'Muzzarella', posicion: 1, rubroId: 2 },
];

function pos(lista: P[], id: number): number {
  return lista.find((p) => p.id === id)!.posicion;
}

test('productosPorPosicion ordena por posición', () => {
  const mezcla: P[] = [productos[2], productos[0], productos[1]];
  assert.deepEqual(productosPorPosicion(mezcla).map((p) => p.id), [1, 2, 3]);
});

test('reordenarProducto baja un producto dentro de su rubro', () => {
  // Lomos: 1,2,3. Bajar id 1 → queda 2,1,3.
  const r = reordenarProducto(productos, 1, 'bajar');
  assert.equal(pos(r, 2), 1);
  assert.equal(pos(r, 1), 2);
  assert.equal(pos(r, 3), 3);
});

test('reordenarProducto no toca productos de otro rubro', () => {
  const r = reordenarProducto(productos, 1, 'bajar');
  assert.equal(pos(r, 4), 1); // Muzzarella (rubro 2) intacto
});

test('reordenarProducto en el extremo no cambia el orden', () => {
  // Bajar el último de Lomos (id 3) no hace nada.
  const r = reordenarProducto(productos, 3, 'bajar');
  assert.deepEqual(
    productosPorPosicion(r.filter((p) => p.rubroId === 1)).map((p) => p.id),
    [1, 2, 3],
  );
});

test('reordenarProducto con id inexistente devuelve la lista igual', () => {
  const r = reordenarProducto(productos, 999, 'subir');
  assert.deepEqual(r.map((p) => [p.id, p.posicion]), productos.map((p) => [p.id, p.posicion]));
});
