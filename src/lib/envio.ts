// Envío del pedido que arma el cliente en la web (VO-15). Lógica pura: qué costo
// corresponde según la zona y si llega al mínimo. El costo sale siempre de las zonas
// cargadas en el admin; si no hay ninguna, no se inventa un monto.

export interface ZonaEnvioPublica {
  id: number;
  nombre: string;
  costoEnvioCentavos: number;
}

export type EnvioPedido =
  | { tipo: 'retira'; costoCentavos: 0 }
  // No hay zonas cargadas: el local confirma el costo por WhatsApp.
  | { tipo: 'a-confirmar'; costoCentavos: 0 }
  // Hay zonas, pero el cliente todavía no eligió la suya.
  | { tipo: 'falta-zona'; costoCentavos: 0 }
  | { tipo: 'zona'; costoCentavos: number; nombre: string };

export function resolverEnvio(
  esEnvio: boolean,
  zonas: readonly ZonaEnvioPublica[],
  zonaId: number | null,
): EnvioPedido {
  if (!esEnvio) return { tipo: 'retira', costoCentavos: 0 };
  if (zonas.length === 0) return { tipo: 'a-confirmar', costoCentavos: 0 };
  const zona = zonas.find((z) => z.id === zonaId);
  if (!zona) return { tipo: 'falta-zona', costoCentavos: 0 };
  return { tipo: 'zona', costoCentavos: zona.costoEnvioCentavos, nombre: zona.nombre };
}

/**
 * Cuánto falta para el pedido mínimo (0 si llega). Se mira el total de productos, sin
 * el envío, y aplica solo a envíos: el que retira no tiene mínimo (decisión D1).
 */
export function faltaParaMinimo(
  esEnvio: boolean,
  subtotalCentavos: number,
  minimoCentavos: number,
): number {
  return esEnvio ? Math.max(0, minimoCentavos - subtotalCentavos) : 0;
}
