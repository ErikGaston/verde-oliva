import { and, asc, desc, eq, gte, inArray, lt } from 'drizzle-orm';
import { db } from '.';
import { empleados, fichajes } from './schema';
import type { Marca, TipoMarca } from '@/lib/rrhh/fichaje';
import type { MarcaEmpleado } from '@/lib/rrhh/reporte-horas';

// Capa de acceso a `fichajes` (RRHH, VO-30). El kiosco /fichaje vive FUERA de
// /admin (sin login): el PIN es la única credencial, así que el `pinHash` se lee
// solo acá, en el servidor, para verificar — nunca viaja a la UI.

// Empleado activo tal como lo necesita el kiosco: id + nombre + su última marca
// (para derivar si lo que sigue es entrada o salida). Nunca el PIN.
export type EmpleadoFichaje = { id: number; nombre: string; ultimaMarca: Marca | null };

/**
 * Empleados activos con su última marca, para armar el kiosco. La última marca por
 * empleado sale de un DISTINCT ON (una fila por empleado, la más reciente): así no
 * se traen todas las marcas históricas en cada carga.
 */
export async function listarEstadoFichaje(): Promise<EmpleadoFichaje[]> {
  const activos = await db
    .select({ id: empleados.id, nombre: empleados.nombre })
    .from(empleados)
    .where(eq(empleados.activo, true))
    .orderBy(asc(empleados.nombre), asc(empleados.id));
  if (activos.length === 0) return [];

  const ids = activos.map((e) => e.id);
  const ultimas = await db
    .selectDistinctOn([fichajes.empleadoId], {
      empleadoId: fichajes.empleadoId,
      tipo: fichajes.tipo,
      momento: fichajes.momento,
    })
    .from(fichajes)
    .where(inArray(fichajes.empleadoId, ids))
    .orderBy(fichajes.empleadoId, desc(fichajes.momento));

  const porEmpleado = new Map<number, Marca>();
  for (const u of ultimas) porEmpleado.set(u.empleadoId, { tipo: u.tipo, momento: u.momento });

  return activos.map((e) => ({
    id: e.id,
    nombre: e.nombre,
    ultimaMarca: porEmpleado.get(e.id) ?? null,
  }));
}

/**
 * Credencial para verificar el PIN en el fichaje: el hash y si está activo. Se usa
 * SOLO dentro de la Server Action del fichaje y el resultado no sale del servidor.
 */
export async function credencialFichaje(
  empleadoId: number,
): Promise<{ pinHash: string; activo: boolean } | undefined> {
  const [fila] = await db
    .select({ pinHash: empleados.pinHash, activo: empleados.activo })
    .from(empleados)
    .where(eq(empleados.id, empleadoId))
    .limit(1);
  return fila;
}

/** Última marca de un empleado: el servidor decide con esto si corresponde entrada o salida. */
export async function ultimaMarca(empleadoId: number): Promise<Marca | null> {
  const [fila] = await db
    .select({ tipo: fichajes.tipo, momento: fichajes.momento })
    .from(fichajes)
    .where(eq(fichajes.empleadoId, empleadoId))
    .orderBy(desc(fichajes.momento))
    .limit(1);
  return fila ? { tipo: fila.tipo, momento: fila.momento } : null;
}

/** Inserta una marca cruda. El `momento` lo pone la base (defaultNow). */
export async function registrarMarca(empleadoId: number, tipo: TipoMarca): Promise<void> {
  await db.insert(fichajes).values({ empleadoId, tipo });
}

/**
 * Marcas de un mes de Córdoba, para el reporte de horas (VO-31). El mes local
 * (anio, mes 1-12) va de `anio-mes-01 00:00 -03:00` al mismo día del mes siguiente:
 * como Córdoba es UTC-3 fijo (sin horario de verano), ese arranque es las 03:00 UTC.
 * Se traen todas las marcas del mes y el dominio las empareja en jornadas.
 */
export async function marcasDelMes(anio: number, mes: number): Promise<MarcaEmpleado[]> {
  const desde = new Date(Date.UTC(anio, mes - 1, 1, 3, 0, 0));
  const hasta = new Date(Date.UTC(anio, mes, 1, 3, 0, 0));
  return db
    .select({ empleadoId: fichajes.empleadoId, tipo: fichajes.tipo, momento: fichajes.momento })
    .from(fichajes)
    .where(and(gte(fichajes.momento, desde), lt(fichajes.momento, hasta)))
    .orderBy(asc(fichajes.momento));
}
