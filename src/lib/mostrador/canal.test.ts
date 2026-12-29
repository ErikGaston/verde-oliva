import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  construirItemsVisor,
  sonIgualesEstados,
  type EstadoVisor,
  type LineaCarrito,
} from './canal';

test('construirItemsVisor: subtotal por línea sin adicionales', () => {
  const lineas: LineaCarrito[] = [
    { nombre: 'Lomo', cantidad: 2, precioUnitarioCentavos: 850000, adicionales: [] },
  ];
  const items = construirItemsVisor(lineas);
  assert.equal(items.length, 1);
  assert.equal(items[0].subtotalCentavos, 1700000);
  assert.deepEqual(items[0].adicionales, []);
});

test('construirItemsVisor: el adicional se suma por unidad y viaja solo el nombre', () => {
  const lineas: LineaCarrito[] = [
    {
      nombre: 'Pizza',
      cantidad: 2,
      precioUnitarioCentavos: 500000,
      adicionales: [{ nombre: 'Aceitunas', precioCentavos: 100000 }],
    },
  ];
  const [item] = construirItemsVisor(lineas);
  // (500000 + 100000) * 2 = 1200000
  assert.equal(item.subtotalCentavos, 1200000);
  assert.deepEqual(item.adicionales, ['Aceitunas']);
});

test('construirItemsVisor: lista vacía', () => {
  assert.deepEqual(construirItemsVisor([]), []);
});

test('sonIgualesEstados: idle vs idle', () => {
  assert.ok(sonIgualesEstados({ tipo: 'idle' }, { tipo: 'idle' }));
});

test('sonIgualesEstados: distinto total marca cambio', () => {
  const base: EstadoVisor = {
    tipo: 'armando',
    items: [],
    subtotalCentavos: 1000,
    envioCentavos: 0,
    zonaNombre: null,
    descuentoCentavos: 0,
    recargoCentavos: 0,
    totalCentavos: 1000,
    pago: null,
  };
  const otro: EstadoVisor = { ...base, totalCentavos: 2000 };
  assert.ok(!sonIgualesEstados(base, otro));
  assert.ok(sonIgualesEstados(base, { ...base }));
});
