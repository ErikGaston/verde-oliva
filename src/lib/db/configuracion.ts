import { eq } from 'drizzle-orm';
import { db } from '.';
import { configuracion } from './schema';
import { LOCAL } from '@/lib/config-local';
import { aHorarioSemanal, type HorarioSemanal, jornadaDe } from '@/lib/horarios';
import type { ConfigLocalInput } from '@/lib/validaciones/config';

// Capa de acceso a `configuracion` (VO-22/23), la fila única con los datos del local
// que se editan en /admin/configuracion.

const FILA_UNICA = 1;

export interface ConfiguracionLocal {
  nombre: string;
  direccion: string;
  whatsapp: string;
  minimoPedidoCentavos: number;
  cerradoHoy: boolean;
  horarios: HorarioSemanal;
  // Cuándo se guardó, o null si nunca se guardó y son los valores iniciales.
  guardadaEn: Date | null;
}

// Lo que vale hasta que se guarda la pantalla por primera vez.
export const CONFIGURACION_INICIAL: ConfiguracionLocal = {
  nombre: LOCAL.nombre,
  direccion: LOCAL.direccion,
  whatsapp: LOCAL.whatsapp,
  minimoPedidoCentavos: 0,
  cerradoHoy: false,
  horarios: LOCAL.horarios,
  guardadaEn: null,
};

export async function obtenerConfiguracion(): Promise<ConfiguracionLocal> {
  const [fila] = await db
    .select()
    .from(configuracion)
    .where(eq(configuracion.id, FILA_UNICA))
    .limit(1);
  if (!fila) return CONFIGURACION_INICIAL;
  return {
    nombre: fila.nombre,
    direccion: fila.direccion,
    whatsapp: fila.whatsapp,
    minimoPedidoCentavos: fila.minimoPedidoCentavos,
    cerradoHoy: fila.cerradoElDia === jornadaDe(new Date()),
    horarios: aHorarioSemanal(fila.horarios),
    guardadaEn: fila.actualizadoEn,
  };
}

export async function guardarConfiguracion(input: ConfigLocalInput): Promise<void> {
  const ahora = new Date();
  const valores = {
    nombre: input.nombre,
    direccion: input.direccion,
    whatsapp: input.whatsapp,
    minimoPedidoCentavos: input.minimoPedidoCentavos,
    cerradoElDia: input.cerradoHoy ? jornadaDe(ahora) : null,
    horarios: input.horarios,
    actualizadoEn: ahora,
  };
  await db
    .insert(configuracion)
    .values({ id: FILA_UNICA, ...valores })
    .onConflictDoUpdate({ target: configuracion.id, set: valores });
}
