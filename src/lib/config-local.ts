// Datos del local. PLACEHOLDER hasta tener la configuración real (irán a la
// base o a variables de entorno). El número de WhatsApp es de ejemplo: cambiarlo
// por el real del local antes de usarlo de verdad.
export const LOCAL = {
  nombre: 'Verde Oliva',
  zona: 'Mi Valle Golf',
  // Formato internacional, solo dígitos (54 + 9 + área + número). EJEMPLO.
  whatsapp: '5493515550100',
  costoEnvioCentavos: 120000, // $1.200
  abierto: true,
} as const;
