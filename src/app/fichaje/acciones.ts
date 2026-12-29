'use server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { proximaAccion } from '@/lib/rrhh/fichaje';
import { credencialFichaje, registrarMarca, ultimaMarca } from '@/lib/db/fichajes';

// Resultado del fichaje para la UI del kiosco.
export type ResultadoFichaje =
  | { estado: 'inicial' }
  | { estado: 'ok'; empleadoId: number; tipo: 'entrada' | 'salida'; mensaje: string }
  | { estado: 'error'; mensaje: string };

// Solo entra el empleado y el PIN. El `tipo` (entrada/salida) NO lo manda el
// cliente: lo decide el servidor por la última marca real (ver abajo).
const fichajeInputSchema = z.object({
  empleadoId: z.coerce.number().int().positive(),
  pin: z.string().regex(/^\d{4}$/),
});

// Mismo mensaje para "no existe", "inactivo" y "PIN incorrecto": no se filtra qué
// falló (si no, un atacante distingue empleados válidos probando ids).
const ERROR_GENERICO = 'No se pudo registrar. Revisá el PIN e intentá de nuevo.';

// Rate-limit en memoria contra fuerza bruta: 4 dígitos = 10.000 combinaciones y
// /fichaje vive fuera de /admin (sin login), así que es alcanzable sin sesión.
// Es una mitigación POR PROCESO: Railway corre una sola instancia, así que el
// contador persiste entre requests; no es un límite distribuido. A los MAX_FALLOS
// seguidos por empleado, se bloquea ese empleado por BLOQUEO_MS.
const MAX_FALLOS = 5;
const BLOQUEO_MS = 60_000;
const intentos = new Map<number, { fallos: number; bloqueadoHasta: number }>();

function estaBloqueado(empleadoId: number): boolean {
  const reg = intentos.get(empleadoId);
  return reg !== undefined && reg.bloqueadoHasta > Date.now();
}

function registrarFallo(empleadoId: number): void {
  const reg = intentos.get(empleadoId) ?? { fallos: 0, bloqueadoHasta: 0 };
  reg.fallos += 1;
  if (reg.fallos >= MAX_FALLOS) {
    reg.bloqueadoHasta = Date.now() + BLOQUEO_MS;
    reg.fallos = 0;
  }
  intentos.set(empleadoId, reg);
}

/**
 * Registra una marca de fichaje. Seguridad (el kiosco no tiene login):
 *  - verifica el PIN con bcrypt.compare contra el hash del empleado;
 *  - decide entrada/salida en el SERVIDOR por la última marca real, no confía en
 *    el cliente;
 *  - rate-limit por empleado contra fuerza bruta;
 *  - un solo mensaje de error para no filtrar qué falló.
 */
export async function registrarFichaje(
  _prev: ResultadoFichaje,
  formData: FormData,
): Promise<ResultadoFichaje> {
  const parsed = fichajeInputSchema.safeParse({
    empleadoId: formData.get('empleadoId'),
    pin: formData.get('pin'),
  });
  if (!parsed.success) {
    return { estado: 'error', mensaje: ERROR_GENERICO };
  }

  const { empleadoId, pin } = parsed.data;

  if (estaBloqueado(empleadoId)) {
    return { estado: 'error', mensaje: 'Demasiados intentos. Esperá un minuto y probá de nuevo.' };
  }

  const credencial = await credencialFichaje(empleadoId);
  if (!credencial || !credencial.activo) {
    registrarFallo(empleadoId);
    return { estado: 'error', mensaje: ERROR_GENERICO };
  }

  const pinOk = await bcrypt.compare(pin, credencial.pinHash);
  if (!pinOk) {
    registrarFallo(empleadoId);
    return { estado: 'error', mensaje: ERROR_GENERICO };
  }

  intentos.delete(empleadoId);

  // El servidor decide el tipo por la última marca real: si la última fue entrada,
  // ahora corresponde salida, y viceversa. Así el cliente no puede forzar el tipo.
  const ultima = await ultimaMarca(empleadoId);
  const tipo = proximaAccion(ultima ? [ultima] : []);
  await registrarMarca(empleadoId, tipo);
  revalidatePath('/fichaje');

  return {
    estado: 'ok',
    empleadoId,
    tipo,
    mensaje: tipo === 'entrada' ? 'Entrada registrada.' : 'Salida registrada.',
  };
}
