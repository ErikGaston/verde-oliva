import ExcelJS from 'exceljs';
import { auth } from '@/auth';
import { pedidosDelRango } from '@/lib/db/reportes';
import { diaCordoba, formatearFechaCordoba, formatearFechaHoraCordoba } from '@/lib/fechas';
import { leerRango } from '@/lib/reportes/rango';
import {
  cantidadVendidos,
  porcentajeCancelados,
  ticketPromedio,
  topProductos,
  totalVendido,
  ventasPorDia,
  ventasPorOrigen,
  ventasPorRubro,
  ventasPorZona,
} from '@/lib/reportes/ventas';
import { ESTADO_LABEL_LARGO, FORMA_PAGO_LABEL, ORIGEN_LABEL } from '../../pedidos/_presentacion';

// Export del reporte de ventas a Excel (VO-12/28), con el mismo rango que se ve en
// pantalla. Es un route handler bajo /admin: verifica sesión + rol admin acá
// adentro (no alcanza con el proxy), igual que el export de horas.

const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const FORMATO_PESOS = '"$"#,##0.00';

// La base guarda centavos; en la planilla van pesos como número, para poder sumar.
const pesos = (centavos: number) => centavos / 100;

// "yyyy-mm-dd" → "dd/mm/yyyy"
const diaLegible = (dia: string) => dia.split('-').reverse().join('/');

export async function GET(request: Request): Promise<Response> {
  const session = await auth();
  if (session?.user?.rol !== 'admin') {
    return new Response('No autorizado.', { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const rango = leerRango(
    searchParams.get('desde'),
    searchParams.get('hasta'),
    diaCordoba(new Date()),
  );
  const pedidos = await pedidosDelRango(rango);

  const wb = new ExcelJS.Workbook();

  const resumen = wb.addWorksheet('Resumen');
  resumen.columns = [
    { header: 'Dato', key: 'dato', width: 28 },
    { header: 'Valor', key: 'valor', width: 18 },
  ];
  resumen.addRow({ dato: 'Desde', valor: diaLegible(rango.desde) });
  resumen.addRow({ dato: 'Hasta', valor: diaLegible(rango.hasta) });
  resumen.addRow({ dato: 'Total vendido', valor: pesos(totalVendido(pedidos)) }).getCell('valor').numFmt = FORMATO_PESOS;
  resumen.addRow({ dato: 'Pedidos (sin cancelados)', valor: cantidadVendidos(pedidos) });
  resumen.addRow({ dato: 'Ticket promedio', valor: pesos(ticketPromedio(pedidos)) }).getCell('valor').numFmt = FORMATO_PESOS;
  resumen.addRow({ dato: 'Cancelados (%)', valor: porcentajeCancelados(pedidos) });

  // Todos los pedidos del rango, también los cancelados (la columna Estado lo dice).
  const detalle = wb.addWorksheet('Pedidos');
  detalle.columns = [
    { header: '#', key: 'id', width: 8 },
    { header: 'Fecha', key: 'fecha', width: 12 },
    { header: 'Hora', key: 'hora', width: 8 },
    { header: 'Cliente', key: 'cliente', width: 26 },
    { header: 'Origen', key: 'origen', width: 12 },
    { header: 'Entrega', key: 'entrega', width: 10 },
    { header: 'Zona', key: 'zona', width: 20 },
    { header: 'Forma de pago', key: 'pago', width: 15 },
    { header: 'Estado', key: 'estado', width: 16 },
    { header: 'Total', key: 'total', width: 14, style: { numFmt: FORMATO_PESOS } },
  ];
  for (const p of pedidos) {
    detalle.addRow({
      id: p.id,
      fecha: formatearFechaCordoba(p.fecha),
      hora: formatearFechaHoraCordoba(p.fecha).split(' ')[1] ?? '',
      cliente: p.clienteNombre ?? 'Mostrador',
      origen: ORIGEN_LABEL[p.origen],
      entrega: p.entregaDomicilio ? 'Envío' : 'Retira',
      zona: p.zonaNombre ?? '',
      pago: FORMA_PAGO_LABEL[p.formaPago],
      estado: ESTADO_LABEL_LARGO[p.estado],
      total: pesos(p.totalCentavos),
    });
  }

  const productos = wb.addWorksheet('Productos');
  productos.columns = [
    { header: 'Producto', key: 'nombre', width: 36 },
    { header: 'Cantidad', key: 'cantidad', width: 12 },
    { header: 'Total', key: 'total', width: 14, style: { numFmt: FORMATO_PESOS } },
  ];
  for (const p of topProductos(pedidos, Infinity)) {
    productos.addRow({ nombre: p.nombreProducto, cantidad: p.cantidad, total: pesos(p.totalCentavos) });
  }

  // Los cuatro cortes de plata, con el mismo formato: clave + total.
  const cortes: { hoja: string; columna: string; filas: { clave: string; totalCentavos: number }[] }[] = [
    {
      hoja: 'Por día',
      columna: 'Día',
      filas: ventasPorDia(pedidos, diaCordoba).map((d) => ({
        clave: diaLegible(d.dia),
        totalCentavos: d.totalCentavos,
      })),
    },
    { hoja: 'Por rubro', columna: 'Rubro', filas: ventasPorRubro(pedidos) },
    {
      hoja: 'Por origen',
      columna: 'Origen',
      filas: ventasPorOrigen(pedidos).map((g) => ({
        ...g,
        clave: ORIGEN_LABEL[g.clave as keyof typeof ORIGEN_LABEL] ?? g.clave,
      })),
    },
    { hoja: 'Por zona', columna: 'Zona', filas: ventasPorZona(pedidos) },
  ];
  for (const corte of cortes) {
    const hoja = wb.addWorksheet(corte.hoja);
    hoja.columns = [
      { header: corte.columna, key: 'clave', width: 28 },
      { header: 'Total', key: 'total', width: 14, style: { numFmt: FORMATO_PESOS } },
    ];
    for (const f of corte.filas) hoja.addRow({ clave: f.clave, total: pesos(f.totalCentavos) });
  }

  for (const hoja of wb.worksheets) hoja.getRow(1).font = { bold: true };

  const buffer = await wb.xlsx.writeBuffer();
  return new Response(buffer, {
    headers: {
      'Content-Type': MIME_XLSX,
      'Content-Disposition': `attachment; filename="ventas-${rango.desde}-a-${rango.hasta}.xlsx"`,
    },
  });
}
