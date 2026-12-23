import { armarLibreta, type ClienteLibreta, type PedidoCliente } from '@/lib/clientes/libreta';

// ⚠️ DATOS DE MUESTRA (VO-26) — la libreta se DERIVA de pedidos pasados. Con VO-1
// esto será una consulta de clientes distintos por teléfono (o la tabla `clientes`
// si se quiere una libreta editable; ver docs/tecnico/modelo-de-datos.md). Acá se
// arma desde un set chico y propio para no acoplarse al _datos-muestra de pedidos.
const PEDIDOS_PASADOS: PedidoCliente[] = [
  // Carla pidió dos veces; la segunda cambió de dirección → manda la más reciente.
  { clienteNombre: 'Carla M.', clienteTelefono: '351 555 1212', direccion: 'San Martín 450', fecha: new Date('2026-12-05T20:00:00-03:00') },
  { clienteNombre: 'Carla Medina', clienteTelefono: '3515551212', direccion: 'Bv. Los Granados 1180', fecha: new Date('2026-12-18T20:30:00-03:00') },
  // Diego, un pedido con envío.
  { clienteNombre: 'Diego Ramírez', clienteTelefono: '351 444 9999', direccion: 'Av. Colón 2450', fecha: new Date('2026-12-17T21:00:00-03:00') },
  // Sofía, retira (sin dirección).
  { clienteNombre: 'Sofía Paz', clienteTelefono: '351 678 1234', direccion: null, fecha: new Date('2026-12-16T20:10:00-03:00') },
  // Ana, clienta frecuente (3 pedidos).
  { clienteNombre: 'Ana Torres', clienteTelefono: '351 321 7788', direccion: 'Ituzaingó 870', fecha: new Date('2026-12-02T19:30:00-03:00') },
  { clienteNombre: 'Ana Torres', clienteTelefono: '351 321 7788', direccion: 'Ituzaingó 870', fecha: new Date('2026-12-09T20:00:00-03:00') },
  { clienteNombre: 'Ana Torres', clienteTelefono: '351 321 7788', direccion: 'Ituzaingó 870', fecha: new Date('2026-12-15T20:20:00-03:00') },
];

export const LIBRETA_MUESTRA: ClienteLibreta[] = armarLibreta(PEDIDOS_PASADOS);
