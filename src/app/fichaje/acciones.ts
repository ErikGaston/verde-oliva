'use server';

import { z } from 'zod';

// Resultado del fichaje para la UI del kiosco.
export type ResultadoFichaje =
  | { estado: 'inicial' }
  | { estado: 'ok'; empleadoId: number; tipo: 'entrada' | 'salida'; mensaje: string }
  | { estado: 'error'; mensaje: string };

const fichajeInputSchema = z.object({
  empleadoId: z.coerce.number().int().positive(),
  tipo: z.enum(['entrada', 'salida']),
  pin: z.string().regex(/^\d{4}$/),
});

/**
 * Registro de una marca de fichaje. Sin DB todavía (VO-1): valida el formato y
 * devuelve ok, pero NO verifica el PIN real ni persiste.
 *
 * TODO (VO-1), importante por seguridad:
 *  - verificar el PIN con bcrypt.compare contra empleado.pin_hash (acá se acepta
 *    cualquier PIN de 4 dígitos);
 *  - determinar el estado real (última marca del empleado) en el SERVIDOR, no
 *    confiar en el `tipo` que manda el cliente;
 *  - rate-limit contra fuerza bruta: 4 dígitos = 10.000 combinaciones, y /fichaje
 *    vive fuera de /admin (sin login), así que es alcanzable sin sesión.
 */
export async function registrarFichaje(
  _prev: ResultadoFichaje,
  formData: FormData,
): Promise<ResultadoFichaje> {
  const parsed = fichajeInputSchema.safeParse({
    empleadoId: formData.get('empleadoId'),
    tipo: formData.get('tipo'),
    pin: formData.get('pin'),
  });

  if (!parsed.success) {
    return { estado: 'error', mensaje: 'No se pudo registrar. Revisá el PIN e intentá de nuevo.' };
  }

  const { empleadoId, tipo } = parsed.data;
  return {
    estado: 'ok',
    empleadoId,
    tipo,
    mensaje:
      tipo === 'entrada'
        ? 'Entrada registrada. (Se guardará cuando se conecte la base, VO-1.)'
        : 'Salida registrada. (Se guardará cuando se conecte la base, VO-1.)',
  };
}
