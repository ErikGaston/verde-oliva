import { notFound } from 'next/navigation';

/**
 * El id de una ruta `[id]`. Si no es un entero positivo, muestra "no existe". Recibe la
 * promesa de `params` para esperarla adentro del Suspense: esperarla en la página
 * retiene la pantalla entera hasta que responde el servidor.
 */
export async function idDeRuta(params: Promise<{ id: string }>): Promise<number> {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  return id;
}
