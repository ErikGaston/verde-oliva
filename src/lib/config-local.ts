import type { HorarioSemanal } from './horarios';

// Datos del local. Irán a la base/config real (VO-1/VO-22). Dirección, teléfono,
// WhatsApp de pedidos y mapa son REALES (confirmados por Erik 23/12/2026). Lo
// marcado EJEMPLO lo trae Gabi y NO se muestra como definitivo (horario, detalle
// de horario, texto de reparto, costo de envío).

// Horario de atención (EJEMPLO): todos los días de 20:00 a 00:30 (cruza
// medianoche). Estructura HorarioSemanal: por día 0=domingo..6=sábado, tramos
// en minutos desde medianoche. Editable desde /admin/configuracion (VO-22/VO-23).
const NOCHE = [{ abreMin: 20 * 60, cierraMin: 30 }];
const horarios: HorarioSemanal = {
  0: NOCHE, 1: NOCHE, 2: NOCHE, 3: NOCHE, 4: NOCHE, 5: NOCHE, 6: NOCHE,
};

export const LOCAL = {
  nombre: 'Verde Oliva',
  // Ubicación REAL (confirmada 23/12/2026).
  zona: 'Barrio Mi Valle Golf',
  ciudad: 'Villa Parque Santa Ana, Córdoba',
  // Dirección y mapa reales (para la landing desktop).
  direccion: 'Av. Olivares, Barrio Mi Valle Golf',
  mapaUrl: 'https://maps.app.goo.gl/roUbpo5AyVc3mBS86',
  // Coordenadas exactas del local (del place "Verde Oliva" en Maps, 23/12/2026).
  // El embed usa esto, no el texto de la dirección: así el pin cae en el local y
  // no a nivel barrio.
  mapaCoords: '-31.5780993,-64.3468595',
  repartoTexto: 'Reparto a zonas cercanas', // EJEMPLO
  // Frase de presentación (reescrita 23/12/2026: la marca se autodefine "Casa de
  // comidas" en la caja; "rotisería de barrio" quedaba pobretón).
  tagline: 'Casa de comidas. Lomos, pizzas, empanadas y papas, recién hechos cada noche.',
  // Detalle extra del horario (no derivable del schedule). EJEMPLO.
  horarioDetalle: 'Cocina hasta las 00:15', // EJEMPLO
  // Horario estructurado (ver arriba). El "¿abierto ahora?" se calcula con
  // estadoDeAtencion (src/lib/horarios.ts), no se guarda como booleano fijo.
  horarios,
  // Override manual del operador: fuerza "cerrado" aunque el horario diga abierto.
  cerradoHoy: false,
  // WhatsApp destino del pedido (REAL, confirmado 23/12/2026). Formato
  // internacional, solo dígitos (54 + 9 + área + número).
  whatsapp: '5493513881552',
  // Mismo número, formateado para mostrar.
  telefonoDisplay: '351 388-1552',
  // Segundo número de pedidos (de la caja, confirmado por Erik 23/12/2026).
  telefono2Display: '351 240-8897',
  costoEnvioCentavos: 120000, // $1.200
} as const;
