'use client';

import { useActionState, useMemo, useState } from 'react';
import { precioCorto } from '@/lib/dinero';
import { conservarLoEscrito } from '@/lib/formulario';
import { buscarClientePorTelefono, type ClienteLibreta } from '@/lib/clientes/libreta';
import { subtotalLinea, totalPedido } from '@/lib/pedidos/calculo';
import { calcularVuelto, pagoSuficiente } from '@/lib/pedidos/vuelto';
import type { FormaPago } from '@/lib/validaciones/pedido';
import { cerrarPedido, editarPedido, type ResultadoPedido } from '../acciones';
import type { Adicional } from '@/lib/db/adicionales';
import type { ProductoAdmin } from '@/lib/db/productos';
import type { ZonaAdmin } from '@/lib/db/zonas';
import { rubrosVisibles, type Rubro } from '@/lib/rubros/rubros';
import { construirItemsVisor, type EstadoVisor } from '@/lib/mostrador/canal';
import { useEmisorVisor } from '@/lib/mostrador/usar-emisor';

const INICIAL: ResultadoPedido = { estado: 'inicial' };
type Origen = 'mostrador' | 'telefono' | 'whatsapp';
type AjusteTipo = 'descuento' | 'recargo';

const FORMAS_PAGO: { valor: FormaPago; label: string }[] = [
  { valor: 'efectivo', label: 'Efectivo' },
  { valor: 'transferencia', label: 'Transferencia' },
  { valor: 'tarjeta', label: 'Tarjeta' },
];

// El operador escribe el monto en pesos; lo guardamos en centavos.
function pesosACentavos(texto: string): number {
  const soloDigitos = texto.replace(/\D/g, '');
  return soloDigitos === '' ? 0 : Number(soloDigitos) * 100;
}

// Adicional tildado en una línea del carrito (VO-27): se identifica por el id del
// adicional; nombre y precio viajan como snapshot al cerrar el pedido.
export type AdicionalLinea = { adicionalId: number; nombre: string; precioCentavos: number };

export type ItemCarrito = {
  id: number;
  nombre: string;
  precioCentavos: number;
  cantidad: number;
  adicionales: AdicionalLinea[];
};

// Estado con el que se precarga la pantalla al EDITAR un pedido existente (VO-10).
export type PedidoInicial = {
  items: ItemCarrito[];
  origen: Origen;
  entregaDomicilio: boolean;
  zonaId: number | '';
  clienteNombre: string;
  clienteTelefono: string;
  direccion: string;
  notas: string;
  // Pago (VO-24). pagaCon y ajusteMonto van en pesos (texto), como los escribe el operador.
  formaPago: FormaPago;
  pagaCon: string;
  ajusteTipo: AjusteTipo;
  ajusteMonto: string;
};

const ORIGENES: { valor: Origen; label: string }[] = [
  { valor: 'mostrador', label: 'Mostrador' },
  { valor: 'telefono', label: 'Teléfono' },
  { valor: 'whatsapp', label: 'WhatsApp' },
];

export function TomarPedido({
  productos,
  rubros,
  zonas,
  adicionalesDisponibles,
  libreta,
  modo = 'nuevo',
  pedidoId,
  inicial,
  esAdmin = false,
}: {
  productos: ProductoAdmin[];
  rubros: readonly Rubro[];
  zonas: ZonaAdmin[];
  adicionalesDisponibles: Adicional[];
  libreta: ClienteLibreta[];
  modo?: 'nuevo' | 'editar';
  pedidoId?: number;
  inicial?: PedidoInicial;
  esAdmin?: boolean;
}) {
  const esEditar = modo === 'editar';
  const [busqueda, setBusqueda] = useState('');
  // null = "Todos" (sin filtro). Las solapas muestran solo rubros activos.
  const [rubroActivo, setRubroActivo] = useState<number | null>(null);
  const rubrosTab = useMemo(() => rubrosVisibles(rubros), [rubros]);
  const [items, setItems] = useState<ItemCarrito[]>(inicial?.items ?? []);
  // Qué línea del carrito tiene abierto el selector de adicionales (VO-27).
  const [adicionalesAbiertosDe, setAdicionalesAbiertosDe] = useState<number | null>(null);
  // Solo celular: los productos y el pedido no entran juntos, así que se ve uno u
  // otro. En la POS se ven los dos y esto no tiene efecto. Al editar arranca en el
  // pedido, que ya viene cargado.
  const [verPedido, setVerPedido] = useState(esEditar);
  const [origen, setOrigen] = useState<Origen>(inicial?.origen ?? 'mostrador');
  const [entregaDomicilio, setEntregaDomicilio] = useState(inicial?.entregaDomicilio ?? false);
  const [zonaId, setZonaId] = useState<number | ''>(inicial?.zonaId ?? '');
  const [formaPago, setFormaPago] = useState<FormaPago>(inicial?.formaPago ?? 'efectivo');
  const [pagaCon, setPagaCon] = useState(inicial?.pagaCon ?? '');
  const [ajusteTipo, setAjusteTipo] = useState<AjusteTipo>(inicial?.ajusteTipo ?? 'descuento');
  const [ajusteMonto, setAjusteMonto] = useState(inicial?.ajusteMonto ?? '');
  // Datos del cliente controlados (VO-26): para autocompletar por teléfono desde la libreta.
  const [clienteNombre, setClienteNombre] = useState(inicial?.clienteNombre ?? '');
  const [clienteTelefono, setClienteTelefono] = useState(inicial?.clienteTelefono ?? '');
  const [direccion, setDireccion] = useState(inicial?.direccion ?? '');
  const [cerrado, accion, cerrando] = useActionState(esEditar ? editarPedido : cerrarPedido, INICIAL);

  const disponibles = useMemo(() => productos.filter((p) => p.disponible), [productos]);
  const grilla = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return disponibles.filter(
      (p) =>
        (rubroActivo === null || p.rubroId === rubroActivo) &&
        (q === '' || p.nombre.toLowerCase().includes(q)),
    );
  }, [disponibles, rubroActivo, busqueda]);

  const zona = zonas.find((z) => z.id === zonaId);
  // Se ofrecen las zonas activas y, al editar, la que el pedido ya tenía.
  const zonasOfrecidas = zonas.filter((z) => z.activa || z.id === inicial?.zonaId);
  const costoEnvio = entregaDomicilio && zona ? zona.costoEnvioCentavos : 0;
  const lineasCalc = items.map((i) => ({
    cantidad: i.cantidad,
    precioUnitarioCentavos: i.precioCentavos,
    adicionales: i.adicionales,
  }));
  const subtotal = totalPedido(lineasCalc, 0);

  // Ajuste (VO-24): solo el admin lo aplica; para el operador queda en cero.
  const ajusteCentavos = esAdmin ? pesosACentavos(ajusteMonto) : 0;
  const descuentoCentavos = ajusteTipo === 'descuento' ? ajusteCentavos : 0;
  const recargoCentavos = ajusteTipo === 'recargo' ? ajusteCentavos : 0;
  const total = totalPedido(lineasCalc, costoEnvio, { descuentoCentavos, recargoCentavos });

  // Vuelto (VO-24): solo en efectivo y cuando el operador cargó "paga con".
  const pagaConCentavos = pesosACentavos(pagaCon);
  const pagaConCargado = formaPago === 'efectivo' && pagaCon.trim() !== '';
  const alcanza = pagoSuficiente(total, pagaConCentavos);
  const vuelto = calcularVuelto(total, pagaConCentavos);

  // Libreta (VO-26): reconocer el teléfono para autocompletar nombre/dirección.
  const clienteConocido = buscarClientePorTelefono(clienteTelefono, libreta);
  const mostrandoSusDatos =
    clienteConocido !== null &&
    clienteNombre === clienteConocido.nombre &&
    (!entregaDomicilio || direccion === (clienteConocido.direccion ?? ''));

  // Visor al cliente (VO-34): el pedido se refleja en la 2ª pantalla de la POS por
  // BroadcastChannel. Con el carrito vacío, el visor queda en idle (marca + QR). Se
  // arma en cada render (barato) y el emisor deduplica antes de enviar. Al EDITAR no
  // se refleja: el cliente que edita un pedido (p. ej. telefónico) no suele estar en
  // el mostrador, así que no mostramos sus datos a quien esté enfrente.
  const estadoVisor: EstadoVisor =
    esEditar || items.length === 0
      ? { tipo: 'idle' }
      : {
          tipo: 'armando',
          items: construirItemsVisor(
            items.map((i) => ({
              nombre: i.nombre,
              cantidad: i.cantidad,
              precioUnitarioCentavos: i.precioCentavos,
              adicionales: i.adicionales,
            })),
          ),
          subtotalCentavos: subtotal,
          envioCentavos: costoEnvio,
          zonaNombre: entregaDomicilio ? (zona?.nombre ?? null) : null,
          descuentoCentavos,
          recargoCentavos,
          totalCentavos: total,
          pago: {
            formaPago,
            pagaConCentavos: pagaConCargado ? pagaConCentavos : null,
            vueltoCentavos: pagaConCargado && alcanza ? vuelto : null,
          },
        };
  useEmisorVisor(estadoVisor);

  function cambiarTelefono(valor: string) {
    setClienteTelefono(valor);
    const encontrado = buscarClientePorTelefono(valor, libreta);
    if (!encontrado) return;
    // Autocompleta solo lo vacío; no pisa lo que el operador ya cargó.
    if (clienteNombre.trim() === '') setClienteNombre(encontrado.nombre);
    if (direccion.trim() === '') setDireccion(encontrado.direccion ?? '');
  }

  function usarDatosDelConocido() {
    if (!clienteConocido) return;
    setClienteNombre(clienteConocido.nombre);
    setDireccion(clienteConocido.direccion ?? '');
  }

  function cambiarVista(aPedido: boolean) {
    setVerPedido(aPedido);
    window.scrollTo(0, 0);
  }

  const unidades = items.reduce((acc, i) => acc + i.cantidad, 0);
  const cantidadDe = (id: number) => items.find((i) => i.id === id)?.cantidad ?? 0;

  function agregar(p: ProductoAdmin) {
    setItems((prev) => {
      const existe = prev.find((i) => i.id === p.id);
      if (existe) return prev.map((i) => (i.id === p.id ? { ...i, cantidad: i.cantidad + 1 } : i));
      return [...prev, { id: p.id, nombre: p.nombre, precioCentavos: p.precioCentavos, cantidad: 1, adicionales: [] }];
    });
  }
  function cambiar(id: number, delta: number) {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, cantidad: i.cantidad + delta } : i))
        .filter((i) => i.cantidad > 0),
    );
  }

  // Tilda/destilda un adicional en una línea (VO-27). El adicional aplica a toda
  // la línea (todas sus unidades); el precio se suma por unidad en el cálculo.
  function alternarAdicional(lineaId: number, adic: Adicional) {
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== lineaId) return i;
        const yaEsta = i.adicionales.some((a) => a.adicionalId === adic.id);
        const adicionales = yaEsta
          ? i.adicionales.filter((a) => a.adicionalId !== adic.id)
          : [
              ...i.adicionales,
              { adicionalId: adic.id, nombre: adic.nombre, precioCentavos: adic.precioCentavos },
            ];
        return { ...i, adicionales };
      }),
    );
  }

  const errores = cerrado.estado === 'error' ? cerrado.errores : {};
  const lineasJson = JSON.stringify(
    items.map((i) => ({
      productoId: i.id,
      nombreProducto: i.nombre,
      cantidad: i.cantidad,
      precioUnitarioCentavos: i.precioCentavos,
      adicionales: i.adicionales.map((a) => ({
        adicionalId: a.adicionalId,
        nombre: a.nombre,
        precioCentavos: a.precioCentavos,
      })),
    })),
  );

  return (
    <div className="flex h-full">
      {/* CENTRO — selección de productos */}
      <section className={`flex min-w-0 flex-1 flex-col overflow-hidden ${verPedido ? 'celular:hidden' : ''}`}>
        <header className="flex items-center justify-between px-6 pb-3 pt-5 celular:flex-col celular:items-stretch celular:gap-3 celular:px-4 celular:pt-4">
          <div>
            <h1 className="font-display text-[24px] font-extrabold tracking-tight">
              {esEditar ? 'Editar pedido' : 'Tomar pedido'}
            </h1>
            <p className="text-[13px] text-muted">Tocá un rubro y después el producto.</p>
          </div>
          <div className="flex h-11 w-[300px] items-center gap-2 rounded-xl border border-line bg-surface px-3 celular:w-full">
            <svg className="h-5 w-5 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3-3" />
            </svg>
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar producto…"
              className="w-full bg-transparent text-[15px] outline-none celular:text-[16px]"
            />
          </div>
        </header>

        <div className="no-sb flex flex-wrap gap-2.5 px-6 pb-3 celular:shrink-0 celular:flex-nowrap celular:gap-2 celular:overflow-x-auto celular:px-4">
          <button
            type="button"
            onClick={() => setRubroActivo(null)}
            className={`h-12 rounded-xl px-5 text-[15px] font-bold celular:h-11 celular:shrink-0 celular:px-4 celular:whitespace-nowrap ${
              rubroActivo === null ? 'bg-olive-700 text-cream' : 'border border-line bg-surface font-semibold'
            }`}
          >
            Todos
          </button>
          {rubrosTab.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRubroActivo(r.id)}
              className={`h-12 rounded-xl px-5 text-[15px] font-bold celular:h-11 celular:shrink-0 celular:px-4 celular:whitespace-nowrap ${
                rubroActivo === r.id ? 'bg-olive-700 text-cream' : 'border border-line bg-surface font-semibold'
              }`}
            >
              {r.nombre}
            </button>
          ))}
        </div>

        <div className="no-sb flex-1 overflow-y-auto px-6 pb-6 pt-1 celular:px-4 celular:pb-28">
          {grilla.length === 0 ? (
            <p className="py-10 text-center text-[15px] text-muted">No hay productos que coincidan.</p>
          ) : (
            <div className="grid grid-cols-4 gap-3 celular:grid-cols-[repeat(auto-fill,minmax(140px,1fr))]">
              {grilla.map((p) => {
                const cant = cantidadDe(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => agregar(p)}
                    className={`relative flex h-28 flex-col justify-between rounded-2xl p-4 text-left active:scale-[.98] celular:h-auto celular:min-h-28 celular:gap-2 celular:p-3 ${
                      cant > 0 ? 'border-2 border-olive-500 bg-surface' : 'border border-line bg-surface hover:border-olive-300'
                    }`}
                  >
                    {cant > 0 && (
                      <span className="absolute right-2 top-2 grid h-7 min-w-7 place-items-center rounded-full bg-olive-600 px-1.5 text-[13px] font-bold text-cream">
                        {cant}
                      </span>
                    )}
                    <span className="text-[15px] font-bold leading-tight celular:pr-6">{p.nombre}</span>
                    <span className="text-[17px] font-extrabold">{precioCorto(p.precioCentavos)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {/* Celular: barra fija para pasar al pedido */}
        <div className="fixed inset-x-0 bottom-0 z-30 hidden border-t border-line bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] celular:block">
          <button
            type="button"
            onClick={() => cambiarVista(true)}
            className="flex h-14 w-full items-center justify-between rounded-2xl bg-olive-600 px-5 font-display text-[16px] font-bold text-cream active:scale-[.99]"
          >
            <span>
              Ver pedido
              {unidades > 0 ? ` · ${unidades} ${unidades === 1 ? 'ítem' : 'ítems'}` : ''}
            </span>
            <span>{unidades > 0 ? precioCorto(total) : 'Vacío'}</span>
          </button>
        </div>
      </section>

      {/* DERECHA — pedido actual */}
      <form
        action={accion}
        onReset={conservarLoEscrito}
        className={`flex w-[360px] shrink-0 flex-col border-l border-line bg-surface celular:w-full celular:border-l-0 ${
          verPedido ? '' : 'celular:hidden'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 pb-3 pt-5 celular:px-4 celular:pt-4">
          <h2 className="font-display text-[18px] font-extrabold tracking-tight">Pedido actual</h2>
          <span className="text-[12px] font-semibold text-muted">{esEditar ? `#${pedidoId}` : 'Nuevo'}</span>
        </div>

        {/* Celular: volver a los productos sin perder lo cargado */}
        <button
          type="button"
          onClick={() => cambiarVista(false)}
          className="mx-4 mt-3 hidden h-12 items-center justify-center gap-2 rounded-xl border border-line bg-cream text-[15px] font-semibold text-olive-700 celular:flex"
        >
          <span aria-hidden>+</span> Agregar productos
        </button>

        {/* origen */}
        <div className="flex items-center gap-2 px-4 pt-3">
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-muted">Origen</span>
          <div className="grid flex-1 grid-cols-3 gap-1 rounded-xl border border-line bg-olive-50 p-1 text-[12.5px] font-semibold">
            {ORIGENES.map((o) => (
              <button
                key={o.valor}
                type="button"
                onClick={() => setOrigen(o.valor)}
                className={`rounded-lg py-1.5 celular:py-2.5 ${origen === o.valor ? 'bg-olive-700 text-cream' : 'text-muted'}`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* items */}
        <div className="no-sb flex-1 space-y-2 overflow-y-auto px-4 py-3">
          {items.length === 0 ? (
            <p className="px-2 py-8 text-center text-[13.5px] text-muted">
              Tocá productos <span className="celular:hidden">de la izquierda </span>para armar el pedido.
            </p>
          ) : (
            items.map((i) => {
              const pickerAbierto = adicionalesAbiertosDe === i.id;
              const lineaTotal = subtotalLinea({
                cantidad: i.cantidad,
                precioUnitarioCentavos: i.precioCentavos,
                adicionales: i.adicionales,
              });
              return (
                <div key={i.id} className="rounded-xl p-2.5 hover:bg-cream">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 rounded-full border border-line bg-olive-50 px-1">
                      <button type="button" onClick={() => cambiar(i.id, -1)} aria-label="Menos" className="grid h-9 w-9 place-items-center text-olive-700 celular:h-11 celular:w-10">
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14" /></svg>
                      </button>
                      <span className="w-4 text-center text-[15px] font-bold">{i.cantidad}</span>
                      <button type="button" onClick={() => cambiar(i.id, 1)} aria-label="Más" className="grid h-9 w-9 place-items-center text-olive-700 celular:h-11 celular:w-10">
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M12 5v14M5 12h14" /></svg>
                      </button>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-semibold celular:whitespace-normal">{i.nombre}</div>
                      <div className="text-[12px] text-muted">{precioCorto(i.precioCentavos)} c/u</div>
                    </div>
                    <div className="text-[14px] font-bold">{precioCorto(lineaTotal)}</div>
                  </div>

                  {/* Adicionales ya tildados en la línea (VO-27) */}
                  {i.adicionales.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1 pl-[52px] celular:pl-0">
                      {i.adicionales.map((a) => (
                        <span
                          key={a.adicionalId}
                          className="rounded-full bg-olive-100 px-2 py-0.5 text-[11.5px] font-semibold text-olive-700"
                        >
                          + {a.nombre} {precioCorto(a.precioCentavos)}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Selector de adicionales de ESTA línea */}
                  {adicionalesDisponibles.length > 0 && (
                    <div className="mt-1.5 celular:mt-0 pl-[52px] celular:pl-0">
                      <button
                        type="button"
                        onClick={() => setAdicionalesAbiertosDe((prev) => (prev === i.id ? null : i.id))}
                        aria-expanded={pickerAbierto}
                        className="text-[12px] font-semibold text-olive-700 celular:min-h-11"
                      >
                        {pickerAbierto ? 'Listo' : '+ Adicionales'}
                      </button>
                      {pickerAbierto && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {adicionalesDisponibles.map((a) => {
                            const elegido = i.adicionales.some((x) => x.adicionalId === a.id);
                            return (
                              <button
                                key={a.id}
                                type="button"
                                onClick={() => alternarAdicional(i.id, a)}
                                aria-pressed={elegido}
                                className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold celular:py-2.5 ${
                                  elegido ? 'bg-olive-600 text-cream' : 'border border-line bg-cream text-ink'
                                }`}
                              >
                                {a.nombre} · {precioCorto(a.precioCentavos)}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* entrega + datos + totales + cerrar */}
        <div className="space-y-3 border-t border-line p-4">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-olive-50 p-1 text-[14px] font-semibold">
            <button type="button" onClick={() => setEntregaDomicilio(true)} className={`rounded-lg py-2.5 ${entregaDomicilio ? 'bg-olive-700 text-cream' : 'text-muted'}`}>
              Envío
            </button>
            <button type="button" onClick={() => setEntregaDomicilio(false)} className={`rounded-lg py-2.5 ${!entregaDomicilio ? 'bg-olive-700 text-cream' : 'text-muted'}`}>
              Retira
            </button>
          </div>

          {entregaDomicilio && (
            <div className="relative">
              <select
                value={zonaId}
                onChange={(e) => setZonaId(e.target.value === '' ? '' : Number(e.target.value))}
                className="h-12 w-full appearance-none rounded-xl border border-line bg-surface px-4 text-[14px] outline-none focus:border-olive-400 celular:text-[16px]"
              >
                <option value="">Elegí la zona de envío…</option>
                {zonasOfrecidas.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.nombre} · {precioCorto(z.costoEnvioCentavos)}
                  </option>
                ))}
              </select>
              <svg className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m6 9 6 6 6-6" />
              </svg>
              {errores.zonaEnvioId && <p role="alert" className="mt-1 text-[12.5px] text-terra">{errores.zonaEnvioId}</p>}
            </div>
          )}

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input name="clienteNombre" value={clienteNombre} onChange={(e) => setClienteNombre(e.target.value)} placeholder="Nombre" className="h-10 rounded-xl border border-line bg-cream px-3 text-[13.5px] outline-none placeholder:text-muted/70 focus:border-olive-400 celular:h-12 celular:min-w-0 celular:text-[16px]" />
              <input name="clienteTelefono" value={clienteTelefono} onChange={(e) => cambiarTelefono(e.target.value)} inputMode="tel" placeholder="Teléfono" className="h-10 rounded-xl border border-line bg-cream px-3 text-[13.5px] outline-none placeholder:text-muted/70 focus:border-olive-400 celular:h-12 celular:min-w-0 celular:text-[16px]" />
            </div>

            {/* Libreta (VO-26): cliente reconocido por teléfono */}
            {clienteConocido && mostrandoSusDatos && (
              <p className="flex items-start gap-2 rounded-xl border border-olive-200 bg-olive-500/10 px-3 py-2 text-[12.5px] text-olive-700">
                <span aria-hidden>✓</span>
                <span>
                  <b>Cliente conocido.</b> Completamos sus datos de la última vez
                  {clienteConocido.pedidos > 1 ? ` (${clienteConocido.pedidos} pedidos)` : ''}. Podés editarlos.
                </span>
              </p>
            )}
            {clienteConocido && !mostrandoSusDatos && (
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-olive-400 bg-surface px-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-bold">{clienteConocido.nombre}</div>
                  <div className="truncate text-[12px] text-muted">
                    {clienteConocido.direccion ?? 'Sin dirección'} · {clienteConocido.pedidos}{' '}
                    {clienteConocido.pedidos === 1 ? 'pedido' : 'pedidos'}
                  </div>
                </div>
                <button type="button" onClick={usarDatosDelConocido} className="h-8 shrink-0 rounded-lg bg-olive-600 px-3 text-[12.5px] font-bold text-cream celular:h-11">
                  Usar sus datos
                </button>
              </div>
            )}

            {entregaDomicilio && (
              <>
                <input name="direccion" value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Dirección (para el envío)" className="h-10 w-full rounded-xl border border-line bg-cream px-3 text-[13.5px] outline-none placeholder:text-muted/70 focus:border-olive-400 celular:h-12 celular:text-[16px]" />
                {errores.direccion && <p role="alert" className="text-[12.5px] text-terra">{errores.direccion}</p>}
              </>
            )}
            <input name="notas" defaultValue={inicial?.notas} placeholder="Nota (opcional) — ej. sin aceitunas" className="h-10 w-full rounded-xl border border-line bg-cream px-3 text-[13.5px] outline-none placeholder:text-muted/70 focus:border-olive-400 celular:h-12 celular:text-[16px]" />
          </div>

          {/* PAGO (VO-24): forma de pago + vuelto (efectivo) + ajuste (solo admin) */}
          <div className="space-y-2 rounded-xl border border-line bg-cream p-3">
            <span className="text-[11px] font-bold uppercase tracking-wide text-muted">Pago</span>
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface p-1 text-[12.5px] font-semibold">
              {FORMAS_PAGO.map((f) => (
                <button
                  key={f.valor}
                  type="button"
                  onClick={() => setFormaPago(f.valor)}
                  className={`rounded-lg py-1.5 celular:py-2.5 ${formaPago === f.valor ? 'bg-olive-700 text-cream' : 'text-muted'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {formaPago === 'efectivo' && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="shrink-0 text-[13px] text-muted">Paga con</span>
                  <input
                    value={pagaCon}
                    onChange={(e) => setPagaCon(e.target.value)}
                    inputMode="numeric"
                    placeholder="$"
                    className={`h-9 flex-1 rounded-lg border bg-surface px-3 text-[14px] outline-none focus:border-olive-400 celular:h-11 celular:min-w-0 celular:text-[16px] ${
                      pagaConCargado && !alcanza ? 'border-terra' : 'border-line'
                    }`}
                  />
                </div>
                {pagaConCargado && alcanza && (
                  <div className="flex justify-between px-1 text-[14px]">
                    <span className="text-muted">Vuelto</span>
                    <span className="font-bold text-olive-700">{precioCorto(vuelto)}</span>
                  </div>
                )}
                {pagaConCargado && !alcanza && (
                  <p role="alert" className="px-1 text-[12.5px] text-terra">
                    No alcanza para cubrir {precioCorto(total)}
                  </p>
                )}
              </div>
            )}

            {esAdmin && (
              <div className="space-y-1.5 border-t border-dashed border-line pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-muted">Ajuste manual</span>
                <div className="flex items-center gap-2 celular:flex-wrap">
                  <div className="relative">
                    <select
                      value={ajusteTipo}
                      onChange={(e) => setAjusteTipo(e.target.value as AjusteTipo)}
                      className="h-9 appearance-none rounded-lg border border-line bg-surface pl-3 pr-7 text-[13px] outline-none focus:border-olive-400 celular:h-11 celular:text-[16px]"
                    >
                      <option value="descuento">Descuento</option>
                      <option value="recargo">Recargo</option>
                    </select>
                    <svg className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </div>
                  <input
                    value={ajusteMonto}
                    onChange={(e) => setAjusteMonto(e.target.value)}
                    inputMode="numeric"
                    placeholder="$"
                    className="h-9 w-24 rounded-lg border border-line bg-surface px-3 text-[14px] outline-none focus:border-olive-400 celular:h-11 celular:text-[16px]"
                  />
                  <span className="text-[12.5px] text-muted">al total</span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1 pt-1 text-[14px]">
            <div className="flex justify-between text-muted"><span>Subtotal</span><span>{precioCorto(subtotal)}</span></div>
            {entregaDomicilio && <div className="flex justify-between text-muted"><span>Envío</span><span>{precioCorto(costoEnvio)}</span></div>}
            {descuentoCentavos > 0 && <div className="flex justify-between text-terra"><span>Descuento</span><span>− {precioCorto(descuentoCentavos)}</span></div>}
            {recargoCentavos > 0 && <div className="flex justify-between text-muted"><span>Recargo</span><span>+ {precioCorto(recargoCentavos)}</span></div>}
            <div className="flex justify-between pt-1 text-[20px] font-extrabold text-ink"><span>Total</span><span>{precioCorto(total)}</span></div>
          </div>

          {errores.lineas && <p role="alert" className="text-[13px] text-terra">{errores.lineas}</p>}
          {cerrado.estado === 'error' && !errores.lineas && !errores.direccion && !errores.zonaEnvioId && (
            <p role="alert" className="text-[13px] text-terra">{cerrado.mensaje}</p>
          )}
          {cerrado.estado === 'pendiente' && (
            <p role="status" className="rounded-xl border border-olive-200 bg-olive-50 px-3 py-2 text-[13px] text-olive-700">
              {cerrado.mensaje}
            </p>
          )}

          {/* datos que no son campos de texto van en hidden, sincronizados con el estado */}
          {esEditar && <input type="hidden" name="pedidoId" value={pedidoId} readOnly />}
          <input type="hidden" name="lineas" value={lineasJson} readOnly />
          <input type="hidden" name="origen" value={origen} readOnly />
          <input type="hidden" name="entregaDomicilio" value={entregaDomicilio ? '1' : ''} readOnly />
          <input type="hidden" name="zonaEnvioId" value={zonaId === '' ? '' : String(zonaId)} readOnly />
          <input type="hidden" name="costoEnvioCentavos" value={String(costoEnvio)} readOnly />
          <input type="hidden" name="formaPago" value={formaPago} readOnly />
          <input type="hidden" name="pagaConCentavos" value={pagaConCargado ? String(pagaConCentavos) : ''} readOnly />
          <input type="hidden" name="descuentoCentavos" value={String(descuentoCentavos)} readOnly />
          <input type="hidden" name="recargoCentavos" value={String(recargoCentavos)} readOnly />

          <button
            type="submit"
            disabled={cerrando || items.length === 0 || (pagaConCargado && !alcanza)}
            className="flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-olive-600 text-[16px] font-bold text-cream active:scale-[.99] disabled:opacity-50"
          >
            {esEditar ? (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M5 12l4 4L19 7" />
              </svg>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="6" y="9" width="12" height="7" rx="1" />
                <path d="M6 9V4h12v5M8 16v4h8v-4" />
              </svg>
            )}
            {esEditar
              ? cerrando
                ? 'Guardando…'
                : 'Guardar cambios'
              : cerrando
                ? 'Cerrando…'
                : 'Cerrar e imprimir'}
          </button>
        </div>
      </form>
    </div>
  );
}
