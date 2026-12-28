import { LOCAL } from '@/lib/config-local';
import type { DiaSemana } from '@/lib/horarios';
import type { ConfigLocalInput } from '@/lib/validaciones/config';

const DIAS: DiaSemana[] = [0, 1, 2, 3, 4, 5, 6];

// Valores iniciales del form, derivados del placeholder src/lib/config-local.ts
// (⚠️ datos de ejemplo hasta VO-1). minimoPedidoCentavos todavía no existe en el
// placeholder, así que arranca en 0. Los horarios se pasan como 7 arrays mutables
// (índice 0=domingo … 6=sábado), la forma que valida y edita la pantalla (VO-23).
export const CONFIG_MUESTRA: ConfigLocalInput = {
  nombre: LOCAL.nombre,
  direccion: `${LOCAL.zona}, ${LOCAL.ciudad}`,
  whatsapp: LOCAL.whatsapp,
  minimoPedidoCentavos: 0,
  cerradoHoy: LOCAL.cerradoHoy,
  horarios: DIAS.map((d) => LOCAL.horarios[d].map((t) => ({ ...t }))),
};
