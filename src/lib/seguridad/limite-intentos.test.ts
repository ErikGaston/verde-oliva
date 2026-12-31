import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearLimitador } from './limite-intentos';

// Reloj falso para controlar el paso del tiempo sin esperar.
function reloj(inicio = 0) {
  let t = inicio;
  return {
    ahora: () => t,
    avanzar: (ms: number) => {
      t += ms;
    },
  };
}

test('permite hasta el máximo y recién bloquea el siguiente', () => {
  const r = reloj();
  const lim = crearLimitador(3, 1000, r.ahora);

  assert.equal(lim.contar('ip').permitido, true); // 1
  assert.equal(lim.contar('ip').permitido, true); // 2
  assert.equal(lim.contar('ip').permitido, true); // 3
  assert.equal(lim.contar('ip').permitido, false); // 4 → bloqueado
});

test('revisar no cuenta: puede llamarse sin gastar intentos', () => {
  const r = reloj();
  const lim = crearLimitador(2, 1000, r.ahora);

  assert.equal(lim.revisar('ip').permitido, true);
  assert.equal(lim.revisar('ip').permitido, true);
  // Nada contado todavía: los dos intentos reales siguen disponibles.
  assert.equal(lim.contar('ip').permitido, true);
  assert.equal(lim.contar('ip').permitido, true);
  assert.equal(lim.contar('ip').permitido, false);
});

test('la ventana se libera cuando expira el tiempo', () => {
  const r = reloj();
  const lim = crearLimitador(2, 1000, r.ahora);

  lim.contar('ip');
  lim.contar('ip');
  assert.equal(lim.contar('ip').permitido, false);

  r.avanzar(1000); // justo en el borde: la ventana ya venció
  assert.equal(lim.contar('ip').permitido, true);
});

test('reintentarEnMs informa cuánto falta para liberarse', () => {
  const r = reloj();
  const lim = crearLimitador(1, 1000, r.ahora);

  lim.contar('ip'); // consume el único permitido
  const res = lim.contar('ip');
  assert.equal(res.permitido, false);
  assert.equal(res.reintentarEnMs, 1000);

  r.avanzar(400);
  assert.equal(lim.revisar('ip').reintentarEnMs, 600);
});

test('limpiar resetea la cuenta (login exitoso)', () => {
  const r = reloj();
  const lim = crearLimitador(2, 1000, r.ahora);

  lim.contar('ip');
  lim.contar('ip');
  assert.equal(lim.revisar('ip').permitido, false);

  lim.limpiar('ip');
  assert.equal(lim.revisar('ip').permitido, true);
  assert.equal(lim.contar('ip').permitido, true);
});

test('cada clave se cuenta por separado', () => {
  const r = reloj();
  const lim = crearLimitador(1, 1000, r.ahora);

  assert.equal(lim.contar('ip-a').permitido, true);
  assert.equal(lim.contar('ip-a').permitido, false); // a bloqueada
  assert.equal(lim.contar('ip-b').permitido, true); // b intacta
});
