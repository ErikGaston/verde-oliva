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
  assert.match(msg, /Total: \$18\.500/);
});

test('deja claro que se paga al recibir', () => {
  const msg = construirMensajePedido(pedidoBase);
  assert.match(msg, /Pago: al recibir/);
});

test('incluye envío con zona y dirección y desglosa el costo', () => {
  const msg = construirMensajePedido({
    ...pedidoBase,
    entrega: 'envio',
    zona: 'Mi Valle Golf',
    costoEnvioCentavos: 120000,
    direccion: 'San Martín 123',
  });
  assert.match(msg, /Entrega: Envío a domicilio/);
  assert.match(msg, /Zona: Mi Valle Golf/);
  assert.match(msg, /Dirección: San Martín 123/);
  assert.match(msg, /Subtotal: \$17\.300/);
  assert.match(msg, /Envío: \$1\.200/);
  assert.match(msg, /Total: \$18\.500/);
});

test('incluye retiro en el local sin dirección ni envío', () => {
  const msg = construirMensajePedido({ ...pedidoBase, entrega: 'retira' });
  assert.match(msg, /Entrega: Retiro en el local/);
  assert.doesNotMatch(msg, /Envío:/);
  assert.doesNotMatch(msg, /Dirección:/);
});

test('incluye los datos de contacto que carga el cliente', () => {
  const msg = construirMensajePedido({
    ...pedidoBase,
    entrega: 'envio',
    direccion: 'Aguaribay 61, Mi Valle Golf',
    nombreCliente: 'Gabi',
    telefono: '3513823066',
    horario: 'Lo antes posible',
  });
  assert.match(msg, /Nombre: Gabi/);
  assert.match(msg, /Teléfono: 3513823066/);
  assert.match(msg, /Hora: Lo antes posible/);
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

test('los adicionales van debajo de su ítem y suman por unidad', () => {
  const msg = construirMensajePedido({
    items: [
      {
        nombre: 'Lomito completo',
        cantidad: 2,
        precioUnitarioCentavos: 850000,
        adicionales: [{ nombre: 'Cheddar', precioCentavos: 50000 }],
      },
    ],
    totalCentavos: 1800000,
  });
  assert.match(msg, /• 2x Lomito completo — \$18\.000\n {3}\+ Cheddar \(\$500 c\/u\)/);
});

test('la nota del ítem va debajo del ítem (VO-36)', () => {
  const msg = construirMensajePedido({
    items: [
      {
        nombre: 'Milanesa napolitana',
        cantidad: 1,
        precioUnitarioCentavos: 900000,
        nota: 'sin cebolla',
      },
    ],
    totalCentavos: 900000,
  });
  assert.match(msg, /• 1x Milanesa napolitana — \$9\.000\n {3}✎ sin cebolla/);
});

test('sin zona, el envío va a confirmar y el total aclara que no lo incluye', () => {
  const msg = construirMensajePedido({ ...pedidoBase, entrega: 'envio', direccion: 'San Martín 123' });
  assert.match(msg, /Envío: a confirmar/);
  assert.match(msg, /Total sin envío: \$18\.500/);
});

test('una zona sin costo lo dice', () => {
  const msg = construirMensajePedido({ ...pedidoBase, entrega: 'envio', zona: 'Centro', costoEnvioCentavos: 0 });
  assert.match(msg, /Envío: sin cargo/);
  assert.match(msg, /Total: \$18\.500/);
});
