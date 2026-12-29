import type { FormEvent } from 'react';

/**
 * Para el `onReset` de los forms con Server Action. Cuando la acción termina, React
 * vacía el form aunque haya vuelto con un error, y se pierde lo que el operador
 * escribió. En los `<select>` pasa también con los controlados: se ve una opción y se
 * guarda otra. Cancelar el reset deja todo como estaba; donde hay que limpiar después
 * de guardar, se remonta con una `key`.
 */
export function conservarLoEscrito(evento: FormEvent<HTMLFormElement>): void {
  evento.preventDefault();
}
