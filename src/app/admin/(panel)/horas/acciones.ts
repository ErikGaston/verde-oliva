'use server';

// Sin DB todavía (VO-1): el export VALIDA el mes pedido pero NO genera el archivo.
// Devuelve `pendiente` para que la UI avise con claridad.
export type ResultadoExportHoras =
  | { estado: 'inicial' }
  | { estado: 'pendiente'; mensaje: string }
  | { estado: 'error'; mensaje: string };

/**
 * Export del reporte de horas del mes a Excel (D9). Stub hasta VO-1. TODO (VO-1):
 * verificar `auth()` + rol admin, leer las marcas del mes desde la base, armar el
 * reporte (src/lib/rrhh/reporte-horas.ts) y devolver el .xlsx para descargar.
 */
export async function exportarHoras(
  _prev: ResultadoExportHoras,
  formData: FormData,
): Promise<ResultadoExportHoras> {
  const anio = Number(formData.get('anio'));
  const mes = Number(formData.get('mes'));

  if (!Number.isInteger(anio) || !Number.isInteger(mes) || mes < 1 || mes > 12) {
    return { estado: 'error', mensaje: 'Mes inválido.' };
  }

  return {
    estado: 'pendiente',
    mensaje: `El Excel de ${String(mes).padStart(2, '0')}/${anio} se generará cuando se conecte la base (VO-1).`,
  };
}
