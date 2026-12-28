import type { empleados } from '@/lib/db/schema';

// Vista de empleado para la UI del form: nunca incluye el hash del PIN.
// `usuarioNombre` es el nombre del usuario vinculado (sale del join), o null. Es
// estructuralmente igual a `EmpleadoAdmin` (db/empleados.ts); el form la usa como
// tipo de su prop. Los datos de muestra se eliminaron cuando VO-29/30/31
// conectaron la persistencia real.
export type EmpleadoMuestra = Pick<
  typeof empleados.$inferSelect,
  'id' | 'nombre' | 'activo' | 'usuarioId'
> & { usuarioNombre: string | null };
