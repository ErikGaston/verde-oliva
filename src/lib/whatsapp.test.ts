import test from 'node:test';
import assert from 'node:assert/strict';
import { construirLinkWhatsApp, construirMensajePedido } from './whatsapp';

const pedidoBase = {
  items: [
    { nombre: 'Lomito completo', cantidad: 2, precioUnitarioCentavos: 850000 },
    { nombre: 'Coca 500ml', cantidad: 1, precioUnitarioCentavos: 150000 },
  ],
  totalCentavos: 1850000,
};

test('el mensaje lista items y total', () => {
  const msg = construirMensajePedido(pedidoBase);
  assert.match(msg, /2x Lomito completo/);
  assert.match(msg, /Total: \$ 18\.500,00/);
});

test('incluye envío con dirección', () => {
  const msg = construirMensajePedido({
    ...pedidoBase,
    entrega: 'envio',
    direccion: 'San Martín 123',
  });
  assert.match(msg, /Envío a: San Martín 123/);
});

test('incluye retiro en el local', () => {
  const msg = construirMensajePedido({ ...pedidoBase, entrega: 'retira' });
  assert.match(msg, /Retiro en el local/);
});

test('el link apunta a wa.me con el número limpio y el texto codificado', () => {
  const link = construirLinkWhatsApp('+54 9 351 555-0100', pedidoBase);
  assert.ok(link.startsWith('https://wa.me/5493515550100?text='));
  assert.ok(!link.includes('\n')); // el salto de línea va codificado, no crudo
  assert.match(link, /%0A/);
});

test('un texto con caracteres especiales no rompe la URL', () => {
  const link = construirLinkWhatsApp('5493515550100', {
    ...pedidoBase,
    notas: 'sin cebolla & extra ají',
  });
  assert.ok(!link.includes(' '));
  assert.ok(link.includes('%26')); // & codificado
});

test('rechaza un número inválido', () => {
  assert.throws(() => construirLinkWhatsApp('123', pedidoBase));
});
