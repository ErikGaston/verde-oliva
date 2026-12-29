import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cantidadVendidos,
  pedidosPorHora,
  porcentajeCancelados,
  resumenDelDia,
  ticketPromedio,
  topProductos,
  totalVendido,
  ventasPorDia,
  ventasPorOrigen,
  ventasPorRubro,
  ventasPorZona,
} from './ventas';
import type { PedidoAnalisis, PedidoVenta } from './ventas';

const pedidos: PedidoVenta[] = [
  { totalCentavos: 800000, estado: 'entregado' },
  { totalCentavos: 500000, estado: 'listo' },
  { totalCentavos: 300000, estado: 'en_preparacion' },
  { totalCentavos: 999999, estado: 'cancelado' }, // no cuenta
];

test('total vendido suma los no cancelados', () => {
  assert.equal(totalVendido(pedidos), 1600000);
});

test('cantidad vendida excluye los cancelados', () => {
  assert.equal(cantidadVendidos(pedidos), 3);
});

test('ticket promedio sobre los no cancelados', () => {
  // 1.600.000 / 3 = 533333.33 → 533333
  assert.equal(ticketPromedio(pedidos), 533333);
});

test('todo vacío o todo cancelado da cero sin dividir por cero', () => {
  assert.equal(totalVendido([]), 0);
  assert.equal(ticketPromedio([]), 0);
  assert.equal(ticketPromedio([{ totalCentavos: 100, estado: 'cancelado' }]), 0);
});

// ───────────────────────── Reportes ampliados (VO-28) ─────────────────────────

// Extractor de hora de prueba: hora UTC del instante (independiente de la zona del runner).
const horaUtc = (d: Date) => d.getUTCHours();

const analisis: PedidoAnalisis[] = [
  {
    totalCentavos: 1_300_000,
    estado: 'entregado',
    fecha: new Date(Date.UTC(2026, 11, 18, 20, 0)),
    origen: 'whatsapp',
    zonaNombre: 'Centro',
    detalles: [
      { nombreProducto: 'Lomo completo', categoria: 'Lomos', cantidad: 2, subtotalCentavos: 1_200_000 },
      { nombreProducto: 'Gaseosa 1.5 L', categoria: 'Bebidas', cantidad: 1, subtotalCentavos: 100_000 },
    ],
  },
  {
    totalCentavos: 800_000,
    estado: 'entregado',
    fecha: new Date(Date.UTC(2026, 11, 18, 20, 0)),
    origen: 'mostrador',
    zonaNombre: null, // retira
    detalles: [{ nombreProducto: 'Pizza napolitana', categoria: 'Pizzas', cantidad: 1, subtotalCentavos: 800_000 }],
  },
  {
    totalCentavos: 600_000,
    estado: 'listo',
    fecha: new Date(Date.UTC(2026, 11, 18, 21, 0)),
    origen: 'whatsapp',
    zonaNombre: 'Centro',
    detalles: [{ nombreProducto: 'Lomo completo', categoria: 'Lomos', cantidad: 1, subtotalCentavos: 600_000 }],
  },
  {
    totalCentavos: 9_999_999,
    estado: 'cancelado', // no cuenta en ningún corte de plata
    fecha: new Date(Date.UTC(2026, 11, 18, 20, 0)),
    origen: 'telefono',
    zonaNombre: 'Alberdi',
    detalles: [{ nombreProducto: 'Pizza napolitana', categoria: 'Pizzas', cantidad: 3, subtotalCentavos: 2_400_000 }],
  },
];

test('porcentaje de cancelados cuenta sobre el total del rango', () => {
  assert.equal(porcentajeCancelados(analisis), 25); // 1 de 4
  assert.equal(porcentajeCancelados([]), 0);
});

test('top productos rankea por cantidad; cancelado no suma; desempata por monto', () => {
  const top = topProductos(analisis);
  assert.deepEqual(
    top.map((p) => [p.nombreProducto, p.cantidad, p.totalCentavos]),
    [
      ['Lomo completo', 3, 1_800_000],
      ['Pizza napolitana', 1, 800_000], // antes de Gaseosa por mayor monto (mismo cantidad)
      ['Gaseosa 1.5 L', 1, 100_000],
    ],
  );
});

test('top productos respeta el límite', () => {
  assert.equal(topProductos(analisis, 1).length, 1);
  assert.equal(topProductos(analisis, 1)[0].nombreProducto, 'Lomo completo');
});

test('ventas por rubro suma subtotales de línea, ordenado desc', () => {
  assert.deepEqual(
    ventasPorRubro(analisis).map((g) => [g.clave, g.totalCentavos]),
    [
      ['Lomos', 1_800_000],
      ['Pizzas', 800_000],
      ['Bebidas', 100_000],
    ],
  );
});

test('ventas por origen suma total del pedido; excluye cancelados', () => {
  assert.deepEqual(
    ventasPorOrigen(analisis).map((g) => [g.clave, g.totalCentavos]),
    [
      ['whatsapp', 1_900_000],
      ['mostrador', 800_000],
    ],
  );
});

test('ventas por zona cuenta solo envíos (zona no nula), sin cancelados', () => {
  assert.deepEqual(
    ventasPorZona(analisis).map((g) => [g.clave, g.totalCentavos]),
    [['Centro', 1_900_000]],
  );
});

test('pedidos por hora agrupa por la hora dada; excluye cancelados', () => {
  assert.deepEqual(
    pedidosPorHora(analisis, horaUtc).map((h) => [h.hora, h.cantidad]),
    [
      [20, 2],
      [21, 1],
    ],
  );
});

test('resumen del día: envíos, retiros y plata sin contar cancelados', () => {
  assert.deepEqual(
    resumenDelDia([
      { totalCentavos: 1000, estado: 'entregado', entregaDomicilio: true },
      { totalCentavos: 2001, estado: 'en_preparacion', entregaDomicilio: false },
      { totalCentavos: 9999, estado: 'cancelado', entregaDomicilio: true },
    ]),
    { pedidos: 2, envios: 1, retiran: 1, vendidoCentavos: 3001, promedioCentavos: 1501 },
  );
  assert.deepEqual(resumenDelDia([]), {
    pedidos: 0, envios: 0, retiran: 0, vendidoCentavos: 0, promedioCentavos: 0,
  });
});

test('ventas por día: agrupa, excluye cancelados y ordena por fecha', () => {
  const p = (iso: string, totalCentavos: number, estado: PedidoAnalisis['estado'] = 'entregado'): PedidoAnalisis => ({
    fecha: new Date(iso), totalCentavos, estado, origen: 'mostrador', zonaNombre: null, detalles: [],
  });
  assert.deepEqual(
    ventasPorDia(
      [p('2026-12-02T12:00:00Z', 5), p('2026-12-01T12:00:00Z', 7), p('2026-12-02T13:00:00Z', 1), p('2026-12-03T12:00:00Z', 9, 'cancelado')],
      (d) => d.toISOString().slice(0, 10),
    ),
    [{ dia: '2026-12-01', totalCentavos: 7 }, { dia: '2026-12-02', totalCentavos: 6 }],
  );
});
