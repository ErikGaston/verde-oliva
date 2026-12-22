import type { HorarioSemanal } from './horarios';

// Datos del local. PLACEHOLDER hasta tener la configuración real (irán a la
// base o a variables de entorno). Los valores marcados EJEMPLO los trae Gabi:
// NO son datos reales todavía y no se deben mostrar como definitivos al cliente.
// El número de WhatsApp es de ejemplo (NO es un número personal real).

// Horario de atención (EJEMPLO): todos los días de 20:00 a 00:30 (cruza
// medianoche). Estructura HorarioSemanal: por día 0=domingo..6=sábado, tramos
// en minutos desde medianoche. Editable desde /admin/configuracion (VO-22/VO-23).
const NOCHE = [{ abreMin: 20 * 60, cierraMin: 30 }];
const horarios: HorarioSemanal = {
  0: NOCHE, 1: NOCHE, 2: NOCHE, 3: NOCHE, 4: NOCHE, 5: NOCHE, 6: NOCHE,
};

export const LOCAL = {
  nombre: 'Verde Oliva',
  // Texto de ubicación para la landing.
  zona: 'Mi Valle Golf',
  ciudad: 'Córdoba',
  repartoTexto: 'Reparto a zonas cercanas', // EJEMPLO
  // Frase de presentación (copy del diseño aprobado 18/12/2026).
  tagline: 'Rotisería de barrio. Lomos, pizzas, empanadas y papas, recién hechos.',
  // Detalle extra del horario (no derivable del schedule). EJEMPLO.
  horarioDetalle: 'Cocina hasta las 00:15', // EJEMPLO
  // Horario estructurado (ver arriba). El "¿abierto ahora?" se calcula con
  // estadoDeAtencion (src/lib/horarios.ts), no se guarda como booleano fijo.
  horarios,
  // Override manual del operador: fuerza "cerrado" aunque el horario diga abierto.
  cerradoHoy: false,
  // WhatsApp destino del pedido. Formato internacional, solo dígitos
  // (54 + 9 + área + número). EJEMPLO — cambiar por el real del local.
  whatsapp: '5493515550100',
  // Mismo número, formateado para mostrar. EJEMPLO.
  telefonoDisplay: '351 555 0100',
  costoEnvioCentavos: 120000, // $1.200
} as const;
