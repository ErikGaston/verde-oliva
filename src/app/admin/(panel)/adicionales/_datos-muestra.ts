// Vista de adicional para la UI. Cuando exista la tabla `adicionales` (VO-27,
// capa de datos en VO-1) este tipo puede derivarse de su `$inferSelect`.
export type AdicionalMuestra = {
  id: number;
  nombre: string;
  precioCentavos: number;
  activo: boolean;
};

// ⚠️ DATOS DE MUESTRA — provisorios hasta la capa de datos real (VO-1). Los
// precios reales los define Gabi; estos son ejemplos (los dos primeros salen de
// los ejemplos de docs/producto/modulos.md § Adicionales).
export const ADICIONALES_MUESTRA: AdicionalMuestra[] = [
  { id: 1, nombre: 'Cheddar', precioCentavos: 50_000, activo: true },
  { id: 2, nombre: 'Huevo frito', precioCentavos: 40_000, activo: true },
  { id: 3, nombre: 'Panceta', precioCentavos: 70_000, activo: true },
  { id: 4, nombre: 'Extra queso', precioCentavos: 60_000, activo: true },
];
