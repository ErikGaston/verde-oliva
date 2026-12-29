import type { ReactNode } from 'react';

/**
 * Lo que se ve mientras cargan los datos: la forma de la pantalla, con las medidas
 * finales para que nada salte cuando llegan. El pulso va en el contenedor y no en cada
 * bloque: es una sola animación, y la POS es modesta. Con "reducir movimiento" no pulsa.
 */
export function Esqueleto({
  etiqueta,
  className = '',
  children,
}: {
  // Lo que anuncia un lector de pantalla ("Cargando pedidos").
  etiqueta: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" className={`motion-safe:animate-pulse ${className}`}>
      <span className="sr-only">{etiqueta}</span>
      {children}
    </div>
  );
}

/** Un bloque gris. La altura y el ancho van en `className`. */
export function Bloque({ className }: { className: string }) {
  return <span className={`block rounded-lg bg-line ${className}`} />;
}
