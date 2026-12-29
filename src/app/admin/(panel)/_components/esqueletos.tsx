import Link from 'next/link';
import { Bloque, Esqueleto } from '@/components/esqueleto';

// Esqueletos del panel. Las alturas repiten las de cada pantalla ya cargada, en la POS
// y en el celular: si cambia el alto de una fila o de un campo, se cambia también acá.

const TARJETA = 'rounded-2xl border border-line bg-surface';
const lista = (cantidad: number) => Array.from({ length: cantidad }, (_, i) => i);

/** Un dato suelto dentro de una línea de texto, como la cantidad de productos. */
export function DatoEnLinea({ className = 'w-40' }: { className?: string }) {
  return (
    <span
      className={`inline-block h-[0.8em] max-w-full rounded bg-line align-middle motion-safe:animate-pulse ${className}`}
    />
  );
}

/** Filas de una lista. `alto` es el alto de una fila, borde incluido. */
function Filas({ cantidad, alto, avatar = false }: { cantidad: number; alto: string; avatar?: boolean }) {
  return lista(cantidad).map((i) => (
    <div
      key={i}
      className={`flex items-center gap-4 border-b border-line px-5 last:border-b-0 celular:px-4 ${alto}`}
    >
      {avatar ? <Bloque className="h-9 w-9 shrink-0 rounded-full" /> : null}
      <Bloque className={`h-4 ${i % 3 === 0 ? 'w-1/4' : i % 3 === 1 ? 'w-1/3' : 'w-1/5'} celular:w-1/2`} />
      <Bloque className="ml-auto h-4 w-20" />
      <Bloque className="h-9 w-9 shrink-0" />
    </div>
  ));
}

function Tabla({
  cantidad,
  alto,
  avatar,
  className = '',
}: {
  cantidad: number;
  alto: string;
  avatar?: boolean;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden ${TARJETA} ${className}`}>
      <div className="flex h-[39px] items-center border-b border-line px-5 celular:hidden">
        <Bloque className="h-3 w-24" />
      </div>
      <Filas cantidad={cantidad} alto={alto} avatar={avatar} />
    </div>
  );
}

// Tira de filtros: en la POS ocupa el ancho que necesita; en el celular se desliza.
function Filtros({ anchos, alto }: { anchos: string[]; alto: string }) {
  return (
    <div className="flex flex-wrap gap-2.5 celular:flex-nowrap celular:gap-2 celular:overflow-hidden">
      {anchos.map((ancho, i) => (
        <Bloque key={i} className={`shrink-0 rounded-xl ${alto} ${ancho}`} />
      ))}
    </div>
  );
}

function Campo({ className = '' }: { className?: string }) {
  return (
    <div className={className}>
      <Bloque className="h-[19px] w-28" />
      <Bloque className="mt-1.5 h-[52px] w-full rounded-xl" />
    </div>
  );
}

// ── Listas ──────────────────────────────────────────────────────────────────────

export function EsqueletoProductos() {
  return (
    <Esqueleto etiqueta="Cargando productos" className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2.5 px-7 pb-3 celular:flex-col celular:flex-nowrap celular:items-stretch celular:px-4">
        <Bloque className="h-11 w-[260px] rounded-xl celular:w-full" />
        <Filtros anchos={['w-20', 'w-24', 'w-24', 'w-28', 'w-24', 'w-24']} alto="h-11" />
      </div>
      <div className="flex-1 overflow-hidden px-7 pb-6 celular:px-4">
        <Tabla cantidad={9} alto="h-[61px] celular:h-[77px]" />
      </div>
    </Esqueleto>
  );
}

export function EsqueletoPedidos() {
  return (
    <Esqueleto etiqueta="Cargando pedidos" className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2.5 px-7 pb-3 celular:flex-col celular:flex-nowrap celular:items-stretch celular:px-4">
        <Bloque className="h-11 w-[280px] rounded-xl celular:w-full" />
        <Bloque className="h-[46px] w-[480px] rounded-xl celular:h-[50px] celular:w-full" />
        <Bloque className="h-[46px] w-[240px] rounded-xl celular:h-[50px] celular:w-full" />
        <Bloque className="h-[46px] w-[400px] rounded-xl celular:hidden" />
      </div>
      <div className="flex-1 overflow-hidden px-7 pb-6 celular:px-4">
        <Tabla cantidad={9} alto="h-[51px] celular:h-[100px]" />
      </div>
    </Esqueleto>
  );
}

/** Empleados y usuarios: tabla que ocupa todo el alto, con la inicial en un círculo. */
export function EsqueletoPersonas({ etiqueta }: { etiqueta: string }) {
  return (
    <Esqueleto etiqueta={etiqueta} className="flex flex-1 flex-col px-7 pb-6 celular:px-4">
      <Tabla cantidad={4} alto="h-[65px] celular:h-[121px]" avatar className="flex-1" />
    </Esqueleto>
  );
}

/** Zonas y adicionales: la lista con el form al costado (debajo, en el celular). */
export function EsqueletoListaConForm({ etiqueta }: { etiqueta: string }) {
  return (
    <Esqueleto
      etiqueta={etiqueta}
      className="grid flex-1 grid-cols-[1fr_380px] gap-5 overflow-hidden px-7 pb-7 celular:grid-cols-1 celular:content-start celular:gap-4 celular:px-4 celular:pb-6"
    >
      <Tabla cantidad={5} alto="h-[65px] celular:h-[72px]" className="h-fit" />
      <div className={`h-fit space-y-4 p-6 celular:p-4 ${TARJETA}`}>
        <Bloque className="h-6 w-32" />
        <Campo />
        <Campo />
        <Bloque className="h-[52px] w-full rounded-xl" />
      </div>
    </Esqueleto>
  );
}

export function EsqueletoRubros() {
  return (
    <Esqueleto
      etiqueta="Cargando rubros"
      className="flex flex-1 flex-col overflow-hidden px-7 pb-7 celular:px-4 celular:pb-6"
    >
      <div className="mb-4 flex items-center gap-2.5 celular:flex-col celular:items-stretch">
        <Bloque className="h-13 flex-1 rounded-xl celular:flex-none" />
        <Bloque className="h-13 w-[180px] rounded-xl celular:w-full" />
      </div>
      <Tabla cantidad={8} alto="h-[61px] celular:h-[126px]" />
    </Esqueleto>
  );
}

// ── Altas y ediciones ───────────────────────────────────────────────────────────

function PieDeForm({ className }: { className: string }) {
  return (
    <div
      className={`flex items-center justify-end gap-2.5 border-t border-line pt-5 celular:grid celular:grid-cols-2 ${className}`}
    >
      <Bloque className="h-12 w-[112px] rounded-xl celular:w-full" />
      <Bloque className="h-12 w-[112px] rounded-xl celular:w-full" />
    </div>
  );
}

export function EsqueletoFormProducto() {
  return (
    <Esqueleto etiqueta="Cargando producto" className={`max-w-[760px] p-7 celular:p-4 ${TARJETA}`}>
      <div className="space-y-5">
        <Campo />
        <div className="grid grid-cols-2 gap-5 celular:grid-cols-1">
          <Campo />
          <Campo />
        </div>
        <div>
          <Bloque className="h-[19px] w-44" />
          <Bloque className="mt-1.5 h-[71px] w-full rounded-xl" />
        </div>
        <Bloque className="h-[72px] w-full rounded-xl" />
      </div>
      <PieDeForm className="mt-7 celular:mt-6" />
    </Esqueleto>
  );
}

/** Empleado y usuario: cuatro campos y los botones al pie. */
export function EsqueletoFormPersona({ etiqueta }: { etiqueta: string }) {
  return (
    <Esqueleto etiqueta={etiqueta} className={`flex w-full flex-1 flex-col p-7 celular:p-4 ${TARJETA}`}>
      <div className="grid grid-cols-2 gap-5 celular:grid-cols-1">
        <Campo />
        <Campo className="pb-[27px]" />
        <Campo className="pb-[27px]" />
        <Campo />
      </div>
      <PieDeForm className="mt-auto celular:mt-6" />
    </Esqueleto>
  );
}

export function EsqueletoAumento() {
  return (
    <Esqueleto
      etiqueta="Cargando productos"
      className="grid grid-cols-[420px_1fr] gap-5 celular:grid-cols-1 celular:gap-4"
    >
      <div className={`h-fit space-y-5 p-6 celular:p-4 ${TARJETA}`}>
        <Campo />
        <Campo />
        <Campo className="pb-[27px]" />
        <Bloque className="h-13 w-full rounded-xl" />
      </div>
      <Tabla cantidad={8} alto="h-[42px]" className="h-fit" />
    </Esqueleto>
  );
}

export function EsqueletoConfiguracion() {
  return (
    <Esqueleto
      etiqueta="Cargando configuración"
      className="flex flex-1 flex-col gap-5 overflow-hidden px-7 pb-7 celular:px-4 celular:pb-6"
    >
      <div className="grid grid-cols-2 gap-5 celular:grid-cols-1">
        {[0, 1].map((i) => (
          <div key={i} className={`h-fit space-y-4 p-6 celular:p-4 ${TARJETA}`}>
            <Bloque className="h-6 w-40" />
            <Campo />
            <Campo className="pb-[23px]" />
          </div>
        ))}
      </div>
      <div className={`space-y-2.5 p-6 celular:p-4 ${TARJETA}`}>
        <Bloque className="h-6 w-48" />
        {lista(7).map((i) => (
          <Bloque key={i} className="h-[78px] w-full rounded-xl celular:h-[148px]" />
        ))}
      </div>
    </Esqueleto>
  );
}

// ── Pedidos ─────────────────────────────────────────────────────────────────────

/** Tomar o editar un pedido: el título ya está, faltan los productos y el pedido. */
export function EsqueletoTomarPedido({ titulo, verPedido = false }: { titulo: string; verPedido?: boolean }) {
  return (
    <div className="flex h-full">
      <section
        className={`flex min-w-0 flex-1 flex-col overflow-hidden ${verPedido ? 'celular:hidden' : ''}`}
      >
        <header className="flex items-center justify-between px-6 pb-3 pt-5 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pt-4">
          <div>
            <h1 className="font-display text-[24px] font-extrabold tracking-tight">{titulo}</h1>
            <p className="text-[13px] text-muted">Tocá un rubro y después el producto.</p>
          </div>
          <div className="h-11 w-[300px] rounded-xl border border-line bg-surface celular:w-full" />
        </header>
        <Esqueleto etiqueta="Cargando productos" className="flex flex-1 flex-col overflow-hidden">
          <div className="px-6 pb-3 celular:px-4">
            <Filtros
              anchos={['w-20', 'w-24', 'w-28', 'w-24', 'w-28', 'w-24', 'w-24']}
              alto="h-12 celular:h-11"
            />
          </div>
          <div className="grid grid-cols-4 gap-3 px-6 pt-1 celular:grid-cols-[repeat(auto-fill,minmax(140px,1fr))] celular:px-4">
            {lista(16).map((i) => (
              <div key={i} className={`flex h-28 flex-col justify-between p-4 celular:p-3 ${TARJETA}`}>
                <Bloque className="h-4 w-3/4" />
                <Bloque className="h-5 w-1/2" />
              </div>
            ))}
          </div>
        </Esqueleto>
      </section>
      <aside
        className={`w-[360px] shrink-0 border-l border-line bg-surface celular:w-full celular:border-l-0 ${
          verPedido ? '' : 'celular:hidden'
        }`}
      >
        <div className="border-b border-line px-5 pb-3 pt-5 celular:px-4 celular:pt-4">
          <h2 className="font-display text-[18px] font-extrabold tracking-tight">Pedido actual</h2>
        </div>
        <div className="space-y-3 p-4 motion-safe:animate-pulse">
          <Bloque className="h-[38px] w-full rounded-xl" />
          <Bloque className="h-14 w-full rounded-xl" />
          <Bloque className="h-14 w-full rounded-xl" />
        </div>
      </aside>
    </div>
  );
}

export function EsqueletoDetallePedido() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center justify-between px-7 pb-4 pt-6 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pb-3 celular:pt-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/pedidos"
            aria-label="Volver a pedidos"
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface text-[18px] celular:shrink-0 celular:self-start"
          >
            ‹
          </Link>
          <div>
            <h1 className="font-display text-[26px] font-extrabold tracking-tight">Pedido</h1>
            <p className="text-[13px] text-muted">
              <DatoEnLinea className="w-52" />
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 motion-safe:animate-pulse">
          <Bloque className="h-12 w-[130px] rounded-xl celular:flex-1" />
          <Bloque className="h-12 w-[105px] rounded-xl celular:flex-1" />
        </div>
      </header>
      <Esqueleto
        etiqueta="Cargando pedido"
        className="grid flex-1 grid-cols-[1fr_360px] gap-5 overflow-hidden px-7 pb-7 celular:grid-cols-1 celular:content-start celular:gap-4 celular:px-4 celular:pb-6"
      >
        <div className={`p-5 celular:p-4 ${TARJETA}`}>
          <Bloque className="mb-3 h-6 w-44" />
          {lista(3).map((i) => (
            <div key={i} className="flex h-[66px] items-center gap-3 border-b border-line">
              <Bloque className="h-8 w-8 shrink-0" />
              <Bloque className="h-4 w-2/5" />
              <Bloque className="ml-auto h-4 w-16" />
            </div>
          ))}
          <Bloque className="mt-5 h-5 w-full" />
          <Bloque className="mt-2 h-8 w-full" />
        </div>
        <div className="space-y-5 celular:space-y-4">
          <div className={`space-y-2.5 p-5 celular:p-4 ${TARJETA}`}>
            <Bloque className="h-6 w-24" />
            <Bloque className="h-[39px] w-3/4" />
            <Bloque className="h-[39px] w-2/3" />
            <Bloque className="h-[39px] w-3/4" />
          </div>
          <div className={`p-5 celular:p-4 ${TARJETA}`}>
            <Bloque className="mb-4 h-6 w-40" />
            <Bloque className="h-[76px] w-full rounded-xl" />
            <Bloque className="mt-5 h-12 w-full rounded-xl" />
          </div>
        </div>
      </Esqueleto>
    </div>
  );
}

// ── Inicio, reportes y horas ────────────────────────────────────────────────────

function Numero({ className = '' }: { className?: string }) {
  return (
    <div className={`p-5 celular:p-4 ${TARJETA} ${className}`}>
      <Bloque className="h-[19px] w-28" />
      <Bloque className="mt-1 h-[51px] w-24" />
      <Bloque className="mt-0.5 h-[19px] w-32" />
    </div>
  );
}

export function EsqueletoNumerosDelDia({ esAdmin }: { esAdmin: boolean }) {
  return (
    <Esqueleto
      etiqueta="Cargando los números del día"
      className={`grid gap-4 celular:grid-cols-2 celular:gap-3 ${esAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}
    >
      <Numero />
      {esAdmin ? <Numero className="celular:order-first celular:col-span-2" /> : null}
      <Numero />
    </Esqueleto>
  );
}

export function EsqueletoUltimosPedidos() {
  return (
    <Esqueleto etiqueta="Cargando los últimos pedidos">
      <Tabla cantidad={5} alto="h-[51px] celular:h-[79px]" />
    </Esqueleto>
  );
}

export function EsqueletoReportes() {
  return (
    <Esqueleto etiqueta="Cargando reporte" className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2.5 px-7 pb-4 celular:grid celular:grid-cols-2 celular:px-4 celular:pb-3">
        <Bloque className="h-12 w-[230px] rounded-xl celular:h-[64px] celular:w-full" />
        <Bloque className="h-12 w-[230px] rounded-xl celular:h-[64px] celular:w-full" />
        <Bloque className="h-[46px] w-[260px] rounded-xl celular:col-span-2 celular:h-[50px] celular:w-full" />
        <Bloque className="ml-auto h-12 w-[125px] rounded-xl celular:col-span-2 celular:ml-0 celular:w-full" />
      </div>
      <div className="flex-1 overflow-hidden px-7 pb-7 celular:px-4 celular:pb-6">
        <div className="grid grid-cols-4 gap-4 celular:grid-cols-2 celular:gap-3">
          <Numero className="celular:col-span-2" />
          <Numero />
          <Numero />
          <Numero className="celular:col-span-2" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 celular:grid-cols-1">
          {[0, 1].map((i) => (
            <div key={i} className={`p-5 celular:p-4 ${TARJETA}`}>
              <Bloque className="mb-3 h-[23px] w-32" />
              <Bloque className="h-32 w-full" />
            </div>
          ))}
        </div>
        <Tabla cantidad={5} alto="h-[42px]" className="mt-4" />
      </div>
    </Esqueleto>
  );
}

export function EsqueletoMes() {
  return (
    <Esqueleto etiqueta="Cargando el mes" className="flex items-center gap-2 celular:flex-wrap">
      <Bloque className="h-[54px] w-[256px] rounded-xl celular:w-full" />
      <Bloque className="h-12 w-[96px] rounded-xl" />
      <Bloque className="h-12 w-[184px] rounded-xl celular:flex-1" />
    </Esqueleto>
  );
}

export function EsqueletoHoras() {
  return (
    <Esqueleto etiqueta="Cargando las horas" className="flex flex-1 flex-col px-7 pb-6 celular:px-4">
      <div className={`flex-1 overflow-hidden ${TARJETA}`}>
        <Filas cantidad={4} alto="h-[73px] celular:h-[78px]" avatar />
      </div>
    </Esqueleto>
  );
}
