import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CartaRubro } from '@/lib/db/carta';
import { construirSecuenciaVisor, type SlideVisor } from './carrusel';

function item(nombre: string) {
  return { nombre, precioCentavos: 1000 };
}
function rubro(nombre: string, n: number): CartaRubro {
  return { nombre, items: Array.from({ length: n }, (_, i) => item(`${nombre} ${i + 1}`)) };
}
const tipos = (s: SlideVisor[]) => s.map((x) => x.tipo);

test('sin rubros devuelve solo el QR (nunca queda sin nada)', () => {
  const seq = construirSecuenciaVisor([]);
  assert.deepEqual(tipos(seq), ['qr']);
});

test('un rubro chico: QR + una sola página 1/1', () => {
  const seq = construirSecuenciaVisor([rubro('Lomos', 4)]);
  assert.deepEqual(tipos(seq), ['qr', 'carta']);
  const carta = seq[1];
  assert.equal(carta.tipo, 'carta');
  if (carta.tipo !== 'carta') return;
  assert.equal(carta.rubro, 'Lomos');
  assert.equal(carta.totalPaginas, 1);
  assert.equal(carta.pagina, 1);
  assert.equal(carta.items.length, 4);
});

test('un rubro grande se parte en páginas numeradas, sin perder ítems', () => {
  const seq = construirSecuenciaVisor([rubro('Pizzas', 20)], { maxItems: 12 });
  const cartas = seq.filter((s) => s.tipo === 'carta');
  assert.equal(cartas.length, 2);
  const [p1, p2] = cartas;
  if (p1.tipo !== 'carta' || p2.tipo !== 'carta') throw new Error('se esperaban cartas');
  assert.deepEqual([p1.pagina, p1.totalPaginas, p1.items.length], [1, 2, 12]);
  assert.deepEqual([p2.pagina, p2.totalPaginas, p2.items.length], [2, 2, 8]);
  // No se duplica ni se pierde ningún producto.
  assert.equal(p1.items.length + p2.items.length, 20);
  assert.equal(p1.items[0].nombre, 'Pizzas 1');
  assert.equal(p2.items.at(-1)?.nombre, 'Pizzas 20');
});

test('el QR reaparece cada qrCada slides de carta, pero no justo antes del QR final', () => {
  const rubros = [rubro('A', 1), rubro('B', 1), rubro('C', 1), rubro('D', 1)];
  const seq = construirSecuenciaVisor(rubros, { maxItems: 12, qrCada: 3 });
  // qr, A, B, C, qr, D  → el QR entra tras la 3ª carta, no tras la última.
  assert.deepEqual(tipos(seq), ['qr', 'carta', 'carta', 'carta', 'qr', 'carta']);
});

test('un rubro sin productos no genera slide', () => {
  const seq = construirSecuenciaVisor([{ nombre: 'Vacío', items: [] }, rubro('Lomos', 2)]);
  assert.deepEqual(tipos(seq), ['qr', 'carta']);
  const carta = seq[1];
  if (carta.tipo !== 'carta') throw new Error('se esperaba carta');
  assert.equal(carta.rubro, 'Lomos');
});
