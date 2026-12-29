// En las pantallas de lista + form (zonas, adicionales), en el celular el form
// queda debajo de la lista: al tocar "Editar" hay que llevar la vista hasta ahí o
// parece que el botón no hizo nada. En la POS están lado a lado y no se mueve nada.
// El corte (1024 px) es el mismo de la variante `celular:` de globals.css.
export function llevarAlFormEnCelular(form: HTMLElement | null): void {
  if (!form || !window.matchMedia('(width < 64rem)').matches) return;
  const sinAnimacion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  form.scrollIntoView({ behavior: sinAnimacion ? 'auto' : 'smooth', block: 'start' });
}
