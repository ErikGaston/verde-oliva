// Lógica pura de rubros (VO-21): orden, visibilidad y reordenamiento. Sin
// dependencias de React ni de la base; se testea sola.

export interface Rubro {
  id: number;
  nombre: string;
  posicion: number;
  activo: boolean;
}

export type Direccion = 'subir' | 'bajar';

// Ordena por `posicion` y, a igualdad, por nombre (estable y predecible).
export function rubrosOrdenados<T extends { posicion: number; nombre: string }>(
  lista: readonly T[],
): T[] {
  return [...lista].sort(
    (a, b) => a.posicion - b.posicion || a.nombre.localeCompare(b.nombre, 'es'),
  );
}

// Rubros visibles en el menú público y en las solapas del POS: solo activos,
// ordenados. Las pantallas de administración muestran todos (no usan esto).
export function rubrosVisibles<
  T extends { posicion: number; nombre: string; activo: boolean },
>(lista: readonly T[]): T[] {
  return rubrosOrdenados(lista.filter((r) => r.activo));
}

// Posición para un rubro nuevo: al final de la lista.
export function siguientePosicion(lista: readonly { posicion: number }[]): number {
  return lista.reduce((max, r) => Math.max(max, r.posicion), 0) + 1;
}

// Mueve el rubro `id` un lugar arriba/abajo intercambiándolo con su vecino en el
// orden actual, y renumera las posiciones 1..n para que no queden huecos.
// Si el rubro no existe o ya está en el extremo, devuelve la lista solo
// renumerada (sin cambios de orden).
export function reordenar<T extends { id: number; posicion: number; nombre: string }>(
  lista: readonly T[],
  id: number,
  direccion: Direccion,
): T[] {
  const ordenada = rubrosOrdenados(lista);
  const normalizar = (l: T[]): T[] => l.map((r, idx) => ({ ...r, posicion: idx + 1 }));

  const i = ordenada.findIndex((r) => r.id === id);
  if (i === -1) return normalizar(ordenada);

  const j = direccion === 'subir' ? i - 1 : i + 1;
  if (j < 0 || j >= ordenada.length) return normalizar(ordenada);

  const copia = [...ordenada];
  [copia[i], copia[j]] = [copia[j], copia[i]];
  return normalizar(copia);
}
