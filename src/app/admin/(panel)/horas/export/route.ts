import ExcelJS from 'exceljs';
import { auth } from '@/auth';
import { formatearFechaCordoba, formatearFechaHoraCordoba } from '@/lib/fechas';
import { formatearHoras, reporteDeHoras } from '@/lib/rrhh/reporte-horas';
import { listarEmpleados } from '@/lib/db/empleados';
import { marcasDelMes } from '@/lib/db/fichajes';

// Export del reporte de horas del mes a Excel (.xlsx), para la liquidación (VO-31).
// Es un route handler bajo /admin, así que verifica la sesión + rol admin acá
// adentro (no alcanza con el proxy): un endpoint sin chequeo es alcanzable directo.

const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

// "HH:mm" en zona Córdoba.
function hora(d: Date): string {
  return formatearFechaHoraCordoba(d).split(' ')[1] ?? '';
}

export async function GET(request: Request): Promise<Response> {
  const session = await auth();
  if (!session?.user || session.user.rol !== 'admin') {
    return new Response('No autorizado.', { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const anio = Number(searchParams.get('anio'));
  const mes = Number(searchParams.get('mes'));
  if (!Number.isInteger(anio) || !Number.isInteger(mes) || mes < 1 || mes > 12) {
    return new Response('Mes inválido.', { status: 400 });
  }

  const [todos, marcas] = await Promise.all([listarEmpleados(), marcasDelMes(anio, mes)]);
  const idsConMarcas = new Set(marcas.map((m) => m.empleadoId));
  const empleados = todos
    .filter((e) => e.activo || idsConMarcas.has(e.id))
    .map((e) => ({ id: e.id, nombre: e.nombre }));
  const reporte = reporteDeHoras(marcas, empleados, anio, mes);

  const mm = String(mes).padStart(2, '0');
  const wb = new ExcelJS.Workbook();

  // Hoja 1: resumen por empleado (lo que se liquida).
  const resumen = wb.addWorksheet('Resumen');
  resumen.columns = [
    { header: 'Empleado', key: 'nombre', width: 26 },
    { header: 'Horas', key: 'horas', width: 12 },
    { header: 'Minutos', key: 'minutos', width: 12 },
  ];
  for (const emp of reporte) {
    resumen.addRow({ nombre: emp.nombre, horas: formatearHoras(emp.totalMinutos), minutos: emp.totalMinutos });
  }
  resumen.getRow(1).font = { bold: true };

  // Hoja 2: detalle por jornada (control de la liquidación).
  const detalle = wb.addWorksheet('Detalle');
  detalle.columns = [
    { header: 'Empleado', key: 'nombre', width: 26 },
    { header: 'Día', key: 'dia', width: 14 },
    { header: 'Entrada', key: 'entrada', width: 10 },
    { header: 'Salida', key: 'salida', width: 10 },
    { header: 'Horas', key: 'horas', width: 12 },
  ];
  for (const emp of reporte) {
    for (const d of emp.dias) {
      for (const j of d.jornadas) {
        detalle.addRow({
          nombre: emp.nombre,
          dia: formatearFechaCordoba(j.entrada),
          entrada: hora(j.entrada),
          salida: j.salida ? hora(j.salida) : 'sin cerrar',
          horas: j.salida ? formatearHoras(j.minutos ?? 0) : '',
        });
      }
    }
  }
  detalle.getRow(1).font = { bold: true };

  const buffer = await wb.xlsx.writeBuffer();
  return new Response(buffer, {
    headers: {
      'Content-Type': MIME_XLSX,
      'Content-Disposition': `attachment; filename="horas-${anio}-${mm}.xlsx"`,
    },
  });
}
