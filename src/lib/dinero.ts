// Dinero en centavos (enteros). El float solo aparece al parsear lo que escribe
// el usuario y se redondea a centavos de inmediato; nunca se opera con float.

function agruparMiles(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Convierte un monto en pesos a centavos enteros.
 * Acepta un number (1500.5) o un string en formato es-AR ("1.500,50").
 */
export function pesosACentavos(valor: string | number): number {
  let numero: number;
  if (typeof valor === 'number') {
    numero = valor;
  } else {
    // es-AR: el punto es separador de miles y la coma es el decimal.
    const limpio = valor
      .trim()
      .replace(/\s/g, '')
      .replace(/\./g, '')
      .replace(',', '.');
    numero = Number(limpio);
  }
  if (!Number.isFinite(numero)) {
    throw new Error(`Monto inválido: ${valor}`);
  }
  return Math.round(numero * 100);
}

/** Formatea centavos como pesos argentinos: 150050 -> "$ 1.500,50". */
export function centavosAPesos(centavos: number): string {
  const signo = centavos < 0 ? '-' : '';
  const abs = Math.abs(Math.round(centavos));
  const pesos = Math.floor(abs / 100);
  const cent = abs % 100;
  return `$ ${signo}${agruparMiles(pesos)},${cent.toString().padStart(2, '0')}`;
}

/**
 * Formato corto para mostrar precios en el menú: "$6.800" cuando es monto
 * entero, "$6.800,50" cuando hay centavos. Más limpio que la versión completa
 * para la grilla de productos.
 */
export function precioCorto(centavos: number): string {
  const signo = centavos < 0 ? '-' : '';
  const abs = Math.abs(Math.round(centavos));
  const pesos = Math.floor(abs / 100);
  const cent = abs % 100;
  const base = `$${signo}${agruparMiles(pesos)}`;
  return cent === 0 ? base : `${base},${cent.toString().padStart(2, '0')}`;
}
