import type { empleados } from '@/lib/db/schema';

// Vista de empleado para la UI: nunca incluye el hash del PIN. `usuarioNombre` es
// el nombre del usuario vinculado (en la base real sale del join), o null.
export type EmpleadoMuestra = Pick<
  typeof empleados.$inferSelect,
  'id' | 'nombre' | 'activo' | 'usuarioId'
> & { usuarioNombre: string | null };

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1 + seed).
export const EMPLEADOS_MUESTRA: EmpleadoMuestra[] = [
  { id: 1, nombre: 'Gabi Pérez', activo: true, usuarioId: 1, usuarioNombre: 'Gabi Pérez' },
  { id: 2, nombre: 'Lucía Gómez', activo: true, usuarioId: 2, usuarioNombre: 'Lucía Gómez' },
  { id: 3, nombre: 'Martín Ruiz', activo: true, usuarioId: null, usuarioNombre: null },
  { id: 4, nombre: 'Sofía Paz', activo: false, usuarioId: null, usuarioNombre: null },
];

export function empleadoMuestraPorId(id: number): EmpleadoMuestra | undefined {
  return EMPLEADOS_MUESTRA.find((e) => e.id === id);
}
