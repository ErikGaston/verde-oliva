import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { firmaSentryValida, mensajeDesdeIssueSentry } from './alertas-telegram';

const secreto = 'secreto-de-prueba';
const firmar = (cuerpo: string): string =>
  createHmac('sha256', secreto).update(cuerpo, 'utf8').digest('hex');

test('firmaSentryValida acepta la firma correcta y rechaza las demás', () => {
  const cuerpo = '{"hola":"mundo"}';
  assert.equal(firmaSentryValida(cuerpo, firmar(cuerpo), secreto), true);
  assert.equal(firmaSentryValida(cuerpo, firmar(`${cuerpo} `), secreto), false);
  assert.equal(firmaSentryValida(cuerpo, null, secreto), false);
  assert.equal(firmaSentryValida(cuerpo, 'firma-cualquiera', secreto), false);
  assert.equal(firmaSentryValida(cuerpo, firmar(cuerpo), 'otro-secreto'), false);
});

test('mensajeDesdeIssueSentry arma el aviso de un issue nuevo', () => {
  const msg = mensajeDesdeIssueSentry({
    action: 'created',
    data: {
      issue: {
        title: 'TypeError: x is not a function',
        culprit: 'GET /admin/pedidos',
        shortId: 'VERDE-OLIVA-7',
        web_url: 'https://proyectos-prod.sentry.io/issues/123/',
      },
    },
  });
  assert.ok(msg);
  assert.match(msg, /nuevo error/);
  assert.match(msg, /TypeError: x is not a function/);
  assert.match(msg, /VERDE-OLIVA-7 · GET \/admin\/pedidos/);
  assert.match(msg, /sentry\.io\/issues\/123/);
});

test('mensajeDesdeIssueSentry solo avisa por issues recién creados', () => {
  assert.equal(mensajeDesdeIssueSentry({ action: 'resolved', data: { issue: { title: 'x' } } }), null);
  assert.equal(mensajeDesdeIssueSentry({ action: 'created', data: {} }), null);
  assert.equal(mensajeDesdeIssueSentry({}), null);
  assert.equal(mensajeDesdeIssueSentry(null), null);
});

test('mensajeDesdeIssueSentry tolera un issue sin campos opcionales', () => {
  const msg = mensajeDesdeIssueSentry({ action: 'created', data: { issue: {} } });
  assert.ok(msg);
  assert.equal(msg.split('\n').length, 2);
  assert.match(msg, /Error sin título/);
});
