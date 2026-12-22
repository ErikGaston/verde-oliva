// Datos del local. PLACEHOLDER hasta tener la configuración real (irán a la
// base o a variables de entorno). Los valores marcados EJEMPLO los trae Gabi:
// NO son datos reales todavía y no se deben mostrar como definitivos al cliente.
// El número de WhatsApp es de ejemplo (NO es un número personal real).
export const LOCAL = {
  nombre: 'Verde Oliva',
  // Texto de ubicación para la landing.
  zona: 'Mi Valle Golf',
  ciudad: 'Córdoba',
  repartoTexto: 'Reparto a zonas cercanas', // EJEMPLO
  // Frase de presentación (copy del diseño aprobado 18/12/2026).
  tagline: 'Rotisería de barrio. Lomos, pizzas, empanadas y papas, recién hechos.',
  // Horario de atención (texto). EJEMPLO — confirmar con Gabi antes de publicar.
  horarioTexto: 'Todos los días, 20:00 a 00:30', // EJEMPLO
  horarioDetalle: 'Cocina hasta las 00:15', // EJEMPLO
  // WhatsApp destino del pedido. Formato internacional, solo dígitos
  // (54 + 9 + área + número). EJEMPLO — cambiar por el real del local.
  whatsapp: '5493515550100',
  // Mismo número, formateado para mostrar. EJEMPLO.
  telefonoDisplay: '351 555 0100',
  costoEnvioCentavos: 120000, // $1.200
  abierto: true,
} as const;
