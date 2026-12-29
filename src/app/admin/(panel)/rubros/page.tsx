import type { Metadata } from 'next';
import { PanelRubros } from './_components/panel-rubros';
import { PRODUCTOS_MUESTRA, RUBROS_MUESTRA } from '../productos/_datos-muestra';

export const metadata: Metadata = { title: 'Rubros · Verde Oliva' };

export default function RubrosPage() {
  // Cuántos productos tiene cada rubro (para bloquear el borrado de uno con productos).
  const productosPorRubro: Record<number, number> = {};
  for (const p of PRODUCTOS_MUESTRA) {
    if (p.rubroId !== null) {
      productosPorRubro[p.rubroId] = (productosPorRubro[p.rubroId] ?? 0) + 1;
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex items-end justify-between px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pb-3 celular:pt-4">
        <div>
          <h1 className="font-display text-[26px] font-extrabold tracking-tight">Rubros</h1>
          <p className="text-[14px] text-muted">
            Ordená cómo se ven las categorías del menú. Un rubro inactivo no aparece en la carta ni en
            las solapas para tomar pedidos.
          </p>
        </div>
      </header>

      {/* ⚠️ Datos de muestra — hasta la capa de datos real (VO-1). */}
      <PanelRubros rubrosIniciales={RUBROS_MUESTRA} productosPorRubro={productosPorRubro} />
    </div>
  );
}
