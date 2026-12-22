import { LOCAL } from '@/lib/config-local';
import type { ConfigLocalInput } from '@/lib/validaciones/config';

// Valores iniciales del form, derivados del placeholder src/lib/config-local.ts
// (⚠️ datos de ejemplo hasta VO-1). minimoPedidoCentavos todavía no existe en el
// placeholder, así que arranca en 0.
export const CONFIG_MUESTRA: ConfigLocalInput = {
  nombre: LOCAL.nombre,
  direccion: `${LOCAL.zona}, ${LOCAL.ciudad}`,
  whatsapp: LOCAL.whatsapp,
  minimoPedidoCentavos: 0,
  cerradoHoy: LOCAL.cerradoHoy,
};
