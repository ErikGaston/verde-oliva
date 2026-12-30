"use client";

import Image from "next/image";
import {
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  agregarItem,
  alternarAdicional,
  cambiarCantidad,
  cambiarNota,
  reconstruirCarrito,
  serializarCarrito,
  subtotalItemCentavos,
  totalCarritoCentavos,
  type AdicionalCarrito,
  type ItemCarrito,
} from "@/lib/carrito";
import {
  borrarUltimoPedido,
  guardarUltimoPedido,
  leerUltimoPedidoCrudo,
  parsearCarritoGuardado,
} from "@/lib/ultimo-pedido";
import { precioCorto } from "@/lib/dinero";
import { construirLinkWhatsApp, type PedidoWhatsApp } from "@/lib/whatsapp";
import {
  faltaParaMinimo,
  resolverEnvio,
  type EnvioPedido,
  type ZonaEnvioPublica,
} from "@/lib/envio";
import type { ProductoMenu } from "@/lib/menu";
import type { EstadoAtencion, HorarioSemanal } from "@/lib/horarios";
import { BannerCerrado, EstadoBadge } from "./estado-local";

type TipoEntrega = "envio" | "retira";

// El último pedido se lee una vez al montar (localStorage no "cambia" solo);
// por eso el subscribe de useSyncExternalStore no necesita notificar nada.
const suscribirNada = () => () => {};

interface LocalConfig {
  nombre: string;
  zona: string;
  whatsapp: string;
  minimoPedidoCentavos: number;
  horarios: HorarioSemanal;
  cerradoHoy: boolean;
  // Abierto o cerrado al armar la página.
  estado: EstadoAtencion;
}

interface Props {
  productos: ProductoMenu[];
  categorias: readonly string[];
  adicionales: AdicionalCarrito[];
  zonas: ZonaEnvioPublica[];
  local: LocalConfig;
}

export default function MenuPublico({
  productos,
  categorias,
  adicionales,
  zonas,
  local,
}: Props) {
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [entrega, setEntrega] = useState<TipoEntrega>("envio");
  const [zonaId, setZonaId] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState<string | null>(null);

  // Paso de datos del pedido (checkout). La web no guarda nada: estos datos
  // solo se usan para armar el mensaje de WhatsApp.
  const [checkoutAbierto, setCheckoutAbierto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [horario, setHorario] = useState("");
  const [notas, setNotas] = useState("");

  // Repetir el último pedido (VO-38). Se lee de localStorage con
  // useSyncExternalStore: en el server no hay localStorage (devuelve null, sin
  // romper la hidratación) y no hace falta setear estado en un effect.
  const crudoUltimo = useSyncExternalStore(
    suscribirNada,
    leerUltimoPedidoCrudo,
    () => null,
  );
  const [descartado, setDescartado] = useState(false);

  const envio = resolverEnvio(entrega === "envio", zonas, zonaId);
  const total = totalCarritoCentavos(carrito, envio.costoCentavos);
  const faltaMinimo = faltaParaMinimo(
    entrega === "envio",
    totalCarritoCentavos(carrito),
    local.minimoPedidoCentavos,
  );
  const cantidadItems = carrito.reduce((acc, i) => acc + i.cantidad, 0);
  const itemDe = (id: number) => carrito.find((i) => i.productoId === id);

  const telDigitos = telefono.replace(/\D/g, "");
  const faltaDireccion = entrega === "envio" && direccion.trim().length === 0;
  // Lo que falta completar, para decírselo al cliente en vez de dejar el botón gris.
  const faltantes = [
    nombre.trim().length === 0 && "nombre",
    telDigitos.length < 6 && "teléfono",
    envio.tipo === "falta-zona" && "zona de envío",
    faltaDireccion && "dirección",
  ].filter((f): f is string => typeof f === "string");
  const puedeEnviar = faltantes.length === 0 && faltaMinimo === 0;

  const grupos = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const coincide = (p: ProductoMenu) =>
      (!categoriaActiva || p.categoria === categoriaActiva) &&
      (!q ||
        p.nombre.toLowerCase().includes(q) ||
        p.descripcion.toLowerCase().includes(q));
    return categorias
      .map((cat) => ({
        categoria: cat,
        items: productos.filter((p) => p.categoria === cat && coincide(p)),
      }))
      .filter((g) => g.items.length > 0);
  }, [productos, categorias, busqueda, categoriaActiva]);

  const linkWhatsApp = useMemo(() => {
    if (carrito.length === 0 || !puedeEnviar) return null;
    const pedido: PedidoWhatsApp = {
      items: carrito.map((i) => ({
        nombre: i.nombre,
        cantidad: i.cantidad,
        precioUnitarioCentavos: i.precioUnitarioCentavos,
        adicionales: i.adicionales,
        nota: i.nota,
      })),
      totalCentavos: total,
      entrega,
      costoEnvioCentavos: envio.costoCentavos,
      zona: envio.tipo === "zona" ? envio.nombre : undefined,
      direccion: entrega === "envio" ? direccion.trim() : undefined,
      nombreCliente: nombre.trim(),
      telefono: telefono.trim(),
      horario: horario.trim() || undefined,
      notas: notas.trim() || undefined,
    };
    try {
      return construirLinkWhatsApp(local.whatsapp, pedido);
    } catch {
      return null;
    }
  }, [
    carrito,
    total,
    entrega,
    envio,
    direccion,
    nombre,
    telefono,
    horario,
    notas,
    puedeEnviar,
    local.whatsapp,
  ]);

  // El pedido guardado, rearmado contra el menú de hoy. Solo se ofrece si el
  // carrito está vacío y no se descartó la sugerencia en esta sesión.
  const guardadoUltimo = parsearCarritoGuardado(crudoUltimo);
  const itemsSugeridos =
    guardadoUltimo && !descartado && carrito.length === 0
      ? reconstruirCarrito(guardadoUltimo.items, productos, adicionales)
      : [];
  const sugerencia =
    itemsSugeridos.length > 0 && guardadoUltimo
      ? {
          items: itemsSugeridos,
          entrega: guardadoUltimo.entrega,
          zonaId: guardadoUltimo.zonaId,
        }
      : null;

  const agregar = (p: ProductoMenu) =>
    setCarrito((c) =>
      agregarItem(c, {
        productoId: p.id,
        nombre: p.nombre,
        precioUnitarioCentavos: p.precioCentavos,
      }),
    );
  const cambiar = (id: number, cantidad: number) =>
    setCarrito((c) => cambiarCantidad(c, id, cantidad));
  const alternar = (id: number, adicional: AdicionalCarrito) =>
    setCarrito((c) => alternarAdicional(c, id, adicional));
  const anotar = (id: number, nota: string) =>
    setCarrito((c) => cambiarNota(c, id, nota));

  // VO-38: al mandar el pedido, se guarda en el navegador para poder repetirlo.
  const guardarParaRepetir = () =>
    guardarUltimoPedido({ items: serializarCarrito(carrito), entrega, zonaId });

  const repetirUltimo = () => {
    if (!sugerencia) return;
    setCarrito(sugerencia.items);
    setEntrega(sugerencia.entrega);
    setZonaId(sugerencia.zonaId);
    setDescartado(true);
  };

  const descartarSugerencia = () => {
    borrarUltimoPedido();
    setDescartado(true);
  };

  return (
    <>
      <div className="min-h-dvh bg-cream">
        <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur">
          <div className="mx-auto max-w-md lg:max-w-6xl lg:px-6">
          <div className="flex items-center justify-between px-4 pb-3 pt-4 lg:px-0">
            <div className="flex items-center gap-2.5">
              <Image
                src="/img/logo.png"
                alt="Verde Oliva"
                width={40}
                height={40}
                className="h-9 w-9 rounded-full object-cover"
              />
              <div className="leading-tight">
                <div className="font-display text-[16px] font-extrabold tracking-tight text-ink">
                  {local.nombre}
                </div>
                <div className="-mt-0.5 text-[11px] text-muted">
                  Casa de comidas · {local.zona}
                </div>
              </div>
            </div>
            <EstadoBadge
              variant="menu"
              horarios={local.horarios}
              cerradoHoy={local.cerradoHoy}
              inicial={local.estado}
            />
          </div>

          <div className="px-4 pb-3 lg:hidden">
            <div
              role="tablist"
              aria-label="Tipo de entrega"
              className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-olive-50 p-1 text-[13px] font-semibold"
            >
              <EntregaTab
                activo={entrega === "envio"}
                onClick={() => setEntrega("envio")}
              >
                Envío a domicilio
              </EntregaTab>
              <EntregaTab
                activo={entrega === "retira"}
                onClick={() => setEntrega("retira")}
              >
                Retiro en el local
              </EntregaTab>
            </div>
          </div>

          <div className="px-4 pb-3 lg:px-0">
            <div className="flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:ring-2 focus-within:ring-olive-500 lg:max-w-md">
              <IconBuscar />
              <input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar en el menú…"
                aria-label="Buscar en el menú"
                className="w-full bg-transparent text-[14px] text-ink outline-none placeholder:text-muted"
              />
            </div>
          </div>

          <nav
            aria-label="Rubros"
            className="no-sb flex gap-2 overflow-x-auto px-4 pb-3 text-[13px] font-semibold lg:flex-wrap lg:px-0"
          >
            <Chip
              activo={categoriaActiva === null}
              onClick={() => setCategoriaActiva(null)}
            >
              Todos
            </Chip>
            {categorias.map((cat) => (
              <Chip
                key={cat}
                activo={categoriaActiva === cat}
                onClick={() => setCategoriaActiva(cat)}
              >
                {cat}
              </Chip>
            ))}
          </nav>
          </div>
        </header>

        {/* Aviso de cerrado (no bloquea: se puede seguir pidiendo). */}
        <div className="mx-auto max-w-md lg:max-w-6xl lg:px-6">
          <BannerCerrado horarios={local.horarios} cerradoHoy={local.cerradoHoy} inicial={local.estado} />
        </div>

        {sugerencia ? (
          <div className="mx-auto max-w-md lg:max-w-6xl lg:px-6">
            <RepetirBanner
              cantidad={sugerencia.items.reduce((a, i) => a + i.cantidad, 0)}
              onRepetir={repetirUltimo}
              onDescartar={descartarSugerencia}
            />
          </div>
        ) : null}

        <div className="mx-auto max-w-md lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8 lg:px-6">
          <main className="px-4 pb-40 pt-2 lg:px-0 lg:pb-16">
          {grupos.length === 0 ? (
            <p className="mt-10 text-center text-[14px] text-muted">
              No encontramos nada con esa búsqueda.
            </p>
          ) : (
            grupos.map((grupo) => (
              <section key={grupo.categoria}>
                <h2 className="mb-2 mt-6 font-display text-[21px] font-extrabold tracking-tight text-ink first:mt-3">
                  {grupo.categoria}
                </h2>
                <div className="lg:grid lg:grid-cols-2 lg:gap-x-4">
                  {grupo.items.map((p) => (
                    <ProductoCard
                      key={p.id}
                      producto={p}
                      item={itemDe(p.id)}
                      adicionales={adicionales}
                      onAgregar={() => agregar(p)}
                      onCambiar={(n) => cambiar(p.id, n)}
                      onAdicional={(a) => alternar(p.id, a)}
                      onNota={(nota) => anotar(p.id, nota)}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
          </main>

          {/* Panel del pedido — solo desktop (en mobile va la barra inferior). */}
          <aside className="hidden lg:block">
            <div className="sticky top-[150px] rounded-2xl border border-line bg-surface p-4 shadow-card">
              <h2 className="font-display text-[17px] font-extrabold tracking-tight text-ink">
                Tu pedido
              </h2>

              <div
                role="tablist"
                aria-label="Tipo de entrega"
                className="mt-3 grid grid-cols-2 gap-1 rounded-xl border border-line bg-olive-50 p-1 text-[12.5px] font-semibold"
              >
                <EntregaTab
                  activo={entrega === "envio"}
                  onClick={() => setEntrega("envio")}
                >
                  Envío
                </EntregaTab>
                <EntregaTab
                  activo={entrega === "retira"}
                  onClick={() => setEntrega("retira")}
                >
                  Retiro
                </EntregaTab>
              </div>

              {cantidadItems === 0 ? (
                <p className="mt-4 text-center text-[13px] leading-snug text-muted">
                  Elegí algo del menú para empezar tu pedido.
                </p>
              ) : (
                <>
                  <ListaItems items={carrito} className="mt-4 text-[13px]" />
                  <div className="mt-3 space-y-0.5 border-t border-line pt-3 text-[13px]">
                    <FilasEnvio envio={envio} total={total} />
                    <div className="flex items-baseline justify-between pt-0.5">
                      <span className="font-display text-[15px] font-extrabold text-ink">
                        Total
                      </span>
                      <span className="font-display text-[18px] font-extrabold text-ink">
                        {precioCorto(total)}
                      </span>
                    </div>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={() => setCheckoutAbierto(true)}
                disabled={cantidadItems === 0}
                className="mt-4 flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-wa px-5 text-[15px] font-bold text-white shadow-lg transition active:scale-[.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-waink disabled:cursor-not-allowed disabled:bg-wa/40 disabled:shadow-none"
              >
                <IconWhatsApp />
                Pedir por WhatsApp
              </button>
              <p className="mt-2 text-center text-[11px] text-muted">
                Pagás al recibir
                {" · "}
                {textoEnvio(envio)}
              </p>
            </div>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
        <div className="mx-auto max-w-md bg-gradient-to-t from-cream via-cream to-transparent p-3 pt-8">
          {cantidadItems > 0 ? (
            <button
              type="button"
              onClick={() => setCheckoutAbierto(true)}
              className="flex h-14 w-full items-center justify-between rounded-2xl bg-wa px-5 text-[15px] font-bold text-white shadow-lg transition active:scale-[.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-waink"
            >
              <span className="flex items-center gap-2.5">
                <IconWhatsApp />
                Pedir por WhatsApp
              </span>
              <span className="flex items-center gap-2">
                <span className="text-[12px] font-medium opacity-90">
                  {cantidadItems} {cantidadItems === 1 ? "ítem" : "ítems"}
                </span>
                <span className="rounded-lg bg-white/20 px-2 py-1 font-display font-extrabold">
                  {precioCorto(total)}
                </span>
              </span>
            </button>
          ) : (
            <div className="flex h-14 w-full items-center justify-center rounded-2xl border border-line bg-surface px-5 text-[14px] font-semibold text-muted">
              Elegí algo del menú para pedir
            </div>
          )}
          <p className="mt-2 text-center text-[11px] text-muted">
            Pagás al recibir
            {" · "}
            {textoEnvio(envio)}
          </p>
        </div>
      </div>

      {checkoutAbierto ? (
        <CheckoutSheet
          items={carrito}
          entrega={entrega}
          onEntrega={setEntrega}
          zonas={zonas}
          zonaId={zonaId}
          onZona={setZonaId}
          envio={envio}
          minimoCentavos={local.minimoPedidoCentavos}
          faltaMinimo={faltaMinimo}
          total={total}
          nombre={nombre}
          onNombre={setNombre}
          telefono={telefono}
          onTelefono={setTelefono}
          direccion={direccion}
          onDireccion={setDireccion}
          horario={horario}
          onHorario={setHorario}
          notas={notas}
          onNotas={setNotas}
          faltantes={faltantes}
          linkWhatsApp={linkWhatsApp}
          onEnviar={guardarParaRepetir}
          onCerrar={() => setCheckoutAbierto(false)}
        />
      ) : null}
    </>
  );
}

function CheckoutSheet({
  items,
  entrega,
  onEntrega,
  zonas,
  zonaId,
  onZona,
  envio,
  minimoCentavos,
  faltaMinimo,
  total,
  nombre,
  onNombre,
  telefono,
  onTelefono,
  direccion,
  onDireccion,
  horario,
  onHorario,
  notas,
  onNotas,
  faltantes,
  linkWhatsApp,
  onEnviar,
  onCerrar,
}: {
  items: ItemCarrito[];
  entrega: TipoEntrega;
  onEntrega: (e: TipoEntrega) => void;
  zonas: ZonaEnvioPublica[];
  zonaId: number | null;
  onZona: (id: number | null) => void;
  envio: EnvioPedido;
  minimoCentavos: number;
  faltaMinimo: number;
  total: number;
  nombre: string;
  onNombre: (v: string) => void;
  telefono: string;
  onTelefono: (v: string) => void;
  direccion: string;
  onDireccion: (v: string) => void;
  horario: string;
  onHorario: (v: string) => void;
  notas: string;
  onNotas: (v: string) => void;
  faltantes: string[];
  linkWhatsApp: string | null;
  onEnviar: () => void;
  onCerrar: () => void;
}) {
  // VO-37: tras abrir WhatsApp, se muestra el aviso de "apretá Enviar" porque el
  // wa.me solo deja el mensaje escrito, no lo manda.
  const [enviado, setEnviado] = useState(false);
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center lg:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Datos del pedido"
    >
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onCerrar}
        className="absolute inset-0 bg-ink/40"
      />
      <div className="relative flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-3xl bg-cream shadow-2xl lg:rounded-3xl">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="font-display text-[18px] font-extrabold tracking-tight text-ink">
            Tu pedido
          </h2>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onCerrar}
            className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-500"
          >
            <IconCerrar />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <ListaItems items={items} className="mb-4 text-[13.5px]" />

          <div
            role="tablist"
            aria-label="Tipo de entrega"
            className="mb-4 grid grid-cols-2 gap-1 rounded-xl border border-line bg-olive-50 p-1 text-[13px] font-semibold"
          >
            <EntregaTab
              activo={entrega === "envio"}
              onClick={() => onEntrega("envio")}
            >
              Envío a domicilio
            </EntregaTab>
            <EntregaTab
              activo={entrega === "retira"}
              onClick={() => onEntrega("retira")}
            >
              Retiro en el local
            </EntregaTab>
          </div>

          <div className="space-y-3">
            <Field
              id="co-nombre"
              label="Nombre"
              value={nombre}
              onChange={onNombre}
              placeholder="Tu nombre"
              autoComplete="name"
            />
            <Field
              id="co-telefono"
              label="Teléfono"
              value={telefono}
              onChange={onTelefono}
              placeholder="Ej: 351 555 0100"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
            />
            {entrega === "envio" && zonas.length > 0 ? (
              <SelectorZona zonas={zonas} zonaId={zonaId} onZona={onZona} />
            ) : null}
            {entrega === "envio" ? (
              <Field
                id="co-direccion"
                label="Dirección"
                value={direccion}
                onChange={onDireccion}
                placeholder="Calle, número y barrio"
                autoComplete="street-address"
              />
            ) : null}
            <Field
              id="co-horario"
              label="Hora (opcional)"
              value={horario}
              onChange={onHorario}
              placeholder="Lo antes posible"
            />
            <Field
              id="co-notas"
              label="Aclaraciones (opcional)"
              value={notas}
              onChange={onNotas}
              placeholder="Ej: sin tomate, timbre roto"
            />
          </div>
        </div>

        <div className="border-t border-line px-4 pb-5 pt-3">
          <div className="mb-3 space-y-0.5 text-[13px]">
            <FilasEnvio envio={envio} total={total} />
            <div className="flex items-baseline justify-between pt-0.5">
              <span className="font-display text-[15px] font-extrabold text-ink">
                Total
              </span>
              <span className="font-display text-[18px] font-extrabold text-ink">
                {precioCorto(total)}
              </span>
            </div>
          </div>

          {enviado && linkWhatsApp ? (
            <ConfirmacionEnvio link={linkWhatsApp} onListo={onCerrar} />
          ) : linkWhatsApp ? (
            <a
              href={linkWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                onEnviar();
                setEnviado(true);
              }}
              className="flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-wa px-5 text-[15px] font-bold text-white shadow-lg transition active:scale-[.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-waink"
            >
              <IconWhatsApp />
              Pedir por WhatsApp
            </a>
          ) : (
            <>
              <div
                aria-disabled="true"
                className="flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-wa/40 px-5 text-[15px] font-bold text-white"
              >
                <IconWhatsApp />
                Pedir por WhatsApp
              </div>
              <p className="mt-2 text-center text-[12px] text-muted">
                {faltaMinimo > 0
                  ? `El mínimo para envío es ${precioCorto(minimoCentavos)}: te faltan ${precioCorto(faltaMinimo)}. También podés retirarlo en el local.`
                  : faltantes.length > 0
                    ? `Para enviar el pedido falta: ${faltantes.join(", ")}.`
                    : "No pudimos armar el mensaje. Llamanos y te tomamos el pedido."}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Qué se le dice al cliente del envío, según lo que ya eligió.
function textoEnvio(envio: EnvioPedido): string {
  switch (envio.tipo) {
    case "retira":
      return "Retirás en el local";
    case "a-confirmar":
      return "El envío se confirma por WhatsApp";
    case "falta-zona":
      return "El envío depende de tu zona";
    case "zona":
      return envio.costoCentavos > 0
        ? `Envío ${precioCorto(envio.costoCentavos)} a ${envio.nombre}`
        : `Envío sin cargo a ${envio.nombre}`;
  }
}

// Desglose del envío arriba del total. El que retira ve solo el total.
function FilasEnvio({ envio, total }: { envio: EnvioPedido; total: number }) {
  if (envio.tipo === "retira") return null;
  const costo =
    envio.tipo === "zona"
      ? envio.costoCentavos > 0
        ? precioCorto(envio.costoCentavos)
        : "Sin cargo"
      : envio.tipo === "falta-zona"
        ? "Según tu zona"
        : "A confirmar";
  return (
    <>
      <Fila etiqueta="Subtotal" valor={precioCorto(total - envio.costoCentavos)} />
      <Fila etiqueta="Envío" valor={costo} />
    </>
  );
}

function SelectorZona({
  zonas,
  zonaId,
  onZona,
}: {
  zonas: ZonaEnvioPublica[];
  zonaId: number | null;
  onZona: (id: number | null) => void;
}) {
  return (
    <div>
      <label
        htmlFor="co-zona"
        className="mb-1 block text-[12.5px] font-semibold text-muted"
      >
        Zona de envío
      </label>
      <div className="relative">
        <select
          id="co-zona"
          value={zonaId ?? ""}
          onChange={(e) => onZona(e.target.value === "" ? null : Number(e.target.value))}
          className="h-12 w-full appearance-none rounded-xl border border-line bg-surface pl-3.5 pr-10 text-[16px] text-ink outline-none transition focus:border-olive-400 focus:ring-2 focus:ring-olive-500"
        >
          <option value="">Elegí tu zona…</option>
          {zonas.map((z) => (
            <option key={z.id} value={z.id}>
              {z.nombre} ·{" "}
              {z.costoEnvioCentavos > 0 ? precioCorto(z.costoEnvioCentavos) : "sin cargo"}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </div>
  );
}

// Lo que lleva el pedido, con los adicionales debajo de cada ítem. La comparten el
// panel de escritorio y la hoja de datos.
function ListaItems({ items, className }: { items: ItemCarrito[]; className: string }) {
  return (
    <ul className={`space-y-1.5 ${className}`}>
      {items.map((i) => (
        <li
          key={i.productoId}
          className="flex items-baseline justify-between gap-3 text-ink"
        >
          <span className="min-w-0">
            <span className="font-semibold">{i.cantidad}x</span> {i.nombre}
            {i.adicionales.length > 0 ? (
              <span className="block text-[12px] text-muted">
                + {i.adicionales.map((a) => a.nombre).join(", ")}
              </span>
            ) : null}
            {i.nota ? (
              <span className="block text-[12px] italic text-muted">✎ {i.nota}</span>
            ) : null}
          </span>
          <span className="shrink-0 font-display font-bold">
            {precioCorto(subtotalItemCentavos(i))}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: "text" | "tel";
  inputMode?: "text" | "tel" | "numeric";
  autoComplete?: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1 block text-[12.5px] font-semibold text-muted"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-[14.5px] text-ink outline-none transition placeholder:text-muted focus:border-olive-400 focus:ring-2 focus:ring-olive-500"
      />
    </div>
  );
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex items-baseline justify-between text-muted">
      <span>{etiqueta}</span>
      <span className="font-medium text-ink">{valor}</span>
    </div>
  );
}

function EntregaTab({
  activo,
  onClick,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={activo}
      onClick={onClick}
      className={`rounded-lg py-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-500 ${
        activo ? "bg-surface text-ink shadow-card" : "text-muted"
      }`}
    >
      {children}
    </button>
  );
}

function Chip({
  activo,
  onClick,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={`shrink-0 rounded-full px-3.5 py-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-500 ${
        activo
          ? "bg-olive-700 text-cream"
          : "border border-line bg-surface text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function ProductoCard({
  producto,
  item,
  adicionales,
  onAgregar,
  onCambiar,
  onAdicional,
  onNota,
}: {
  producto: ProductoMenu;
  item: ItemCarrito | undefined;
  adicionales: AdicionalCarrito[];
  onAgregar: () => void;
  onCambiar: (cantidad: number) => void;
  onAdicional: (adicional: AdicionalCarrito) => void;
  onNota: (nota: string) => void;
}) {
  const cantidad = item?.cantidad ?? 0;
  const enCarrito = cantidad > 0;
  return (
    <article
      className={`mb-3 rounded-2xl bg-surface p-3 shadow-card ${
        enCarrito ? "border-2 border-olive-300" : "border border-line"
      }`}
    >
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-[15px] font-bold tracking-tight text-ink">
              {producto.nombre}
            </h3>
            {producto.destacado ? (
              <span className="rounded bg-accent/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">
                Más pedido
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-[12.5px] leading-snug text-muted">
            {producto.descripcion}
          </p>
          <div className="mt-2 font-display text-[16px] font-extrabold text-ink">
            {precioCorto(producto.precioCentavos)}
          </div>
        </div>

        {enCarrito ? (
          <div className="flex shrink-0 items-center gap-2 self-center rounded-full bg-olive-600 px-1.5 py-1 text-cream">
            <button
              type="button"
              aria-label={`Quitar uno de ${producto.nombre}`}
              onClick={() => onCambiar(cantidad - 1)}
              className="grid h-9 w-9 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream"
            >
              <IconMenos />
            </button>
            <span className="w-4 text-center font-bold" aria-live="polite">
              {cantidad}
            </span>
            <button
              type="button"
              aria-label={`Agregar uno de ${producto.nombre}`}
              onClick={() => onCambiar(cantidad + 1)}
              className="grid h-9 w-9 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream"
            >
              <IconMas />
            </button>
          </div>
        ) : (
          <div className="relative shrink-0">
            <div className="grid h-20 w-20 place-items-center rounded-xl bg-olive-100 text-olive-400">
              <IconBolsa />
            </div>
            <button
              type="button"
              aria-label={`Agregar ${producto.nombre}`}
              onClick={onAgregar}
              className="absolute -bottom-2 -right-2 grid h-11 w-11 place-items-center rounded-full bg-olive-600 text-cream shadow-lg transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-800"
            >
              <IconMas />
            </button>
          </div>
        )}
      </div>

      {item && adicionales.length > 0 ? (
        <SelectorAdicionales
          item={item}
          adicionales={adicionales}
          onAdicional={onAdicional}
        />
      ) : null}

      {item ? <NotaItem item={item} onNota={onNota} /> : null}
    </article>
  );
}

// Aclaración del cliente para un ítem (VO-36): aparece cuando el producto está en
// el pedido. Va al mensaje de WhatsApp debajo de su ítem.
function NotaItem({
  item,
  onNota,
}: {
  item: ItemCarrito;
  onNota: (nota: string) => void;
}) {
  const [abierto, setAbierto] = useState(Boolean(item.nota));
  return (
    <div className="mt-2 border-t border-line pt-1">
      {abierto ? (
        <input
          type="text"
          value={item.nota ?? ""}
          onChange={(e) => onNota(e.target.value)}
          maxLength={120}
          placeholder="Aclaración: sin cebolla, bien cocida…"
          aria-label={`Aclaración para ${item.nombre}`}
          className="h-11 w-full rounded-lg border border-line bg-cream px-3 text-[13.5px] text-ink outline-none transition placeholder:text-muted focus:border-olive-400 focus:ring-2 focus:ring-olive-500"
        />
      ) : (
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="flex min-h-11 w-full items-center text-left text-[13px] font-semibold text-olive-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-500"
        >
          ✎ Agregar una aclaración
        </button>
      )}
    </div>
  );
}

// Oferta de rearmar el último pedido (VO-38). Solo aparece si hay uno guardado en
// el navegador y el carrito está vacío.
function RepetirBanner({
  cantidad,
  onRepetir,
  onDescartar,
}: {
  cantidad: number;
  onRepetir: () => void;
  onDescartar: () => void;
}) {
  return (
    <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-olive-200 bg-olive-50 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold text-ink">¿Repetir tu último pedido?</p>
        <p className="text-[12.5px] text-muted">
          {cantidad} {cantidad === 1 ? "ítem" : "ítems"} · con los precios de hoy
        </p>
      </div>
      <button
        type="button"
        onClick={onRepetir}
        className="h-10 shrink-0 rounded-xl bg-olive-700 px-4 text-[13.5px] font-bold text-cream transition active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-800"
      >
        Repetir
      </button>
      <button
        type="button"
        onClick={onDescartar}
        aria-label="Descartar"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-500"
      >
        <IconCerrar />
      </button>
    </div>
  );
}

// Tras tocar "Pedir por WhatsApp" se abre WhatsApp con el mensaje escrito, pero el
// cliente todavía tiene que apretar Enviar: este aviso lo deja claro (VO-37).
function ConfirmacionEnvio({
  link,
  onListo,
}: {
  link: string;
  onListo: () => void;
}) {
  return (
    <div className="rounded-2xl border border-olive-200 bg-olive-50 p-4 text-center">
      <p className="text-[14.5px] font-bold text-ink">
        Abrí WhatsApp y apretá <span className="text-wa">Enviar</span>
      </p>
      <p className="mx-auto mt-1 max-w-[280px] text-[12.5px] leading-snug text-muted">
        Tu pedido queda escrito en el chat. Recién nos llega cuando lo mandás.
      </p>
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-wa px-5 text-[14px] font-bold text-white shadow-lg transition active:scale-[.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-waink"
      >
        <IconWhatsApp />
        Volver a abrir WhatsApp
      </a>
      <button
        type="button"
        onClick={onListo}
        className="mt-2 h-11 w-full rounded-2xl border border-line bg-surface px-5 text-[14px] font-semibold text-ink transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-500"
      >
        Listo, lo mandé
      </button>
    </div>
  );
}

// Aparece recién cuando el producto está en el pedido: así la carta queda limpia.
function SelectorAdicionales({
  item,
  adicionales,
  onAdicional,
}: {
  item: ItemCarrito;
  adicionales: AdicionalCarrito[];
  onAdicional: (adicional: AdicionalCarrito) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const elegidos = item.adicionales.length;
  return (
    <div className="mt-2 border-t border-line pt-1">
      <button
        type="button"
        aria-expanded={abierto}
        aria-label={`Adicionales de ${item.nombre}`}
        onClick={() => setAbierto((v) => !v)}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg text-left text-[13px] font-semibold text-olive-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-500"
      >
        <span className="min-w-0">
          {elegidos > 0
            ? `+ ${item.adicionales.map((a) => a.nombre).join(", ")}`
            : "+ Adicionales"}
        </span>
        <span className="shrink-0 text-[12px] text-muted">
          {abierto ? "Listo" : elegidos > 0 ? "Cambiar" : "Elegir"}
        </span>
      </button>
      {abierto ? (
        <div className="pb-1">
          {item.cantidad > 1 ? (
            <p className="mb-2 text-[12px] text-muted">
              Se suman a cada unidad. Si querés distintas, aclaralo al final del pedido.
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {adicionales.map((a) => {
              const elegido = item.adicionales.some((x) => x.id === a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={elegido}
                  onClick={() => onAdicional(a)}
                  className={`min-h-11 rounded-full px-3.5 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-500 ${
                    elegido
                      ? "bg-olive-600 text-cream"
                      : "border border-line bg-cream text-ink"
                  }`}
                >
                  {a.nombre} · {precioCorto(a.precioCentavos)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function IconBuscar() {
  return (
    <svg
      className="h-4 w-4 text-muted"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3-3" />
    </svg>
  );
}

function IconCerrar() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function IconMas() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function IconMenos() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      aria-hidden="true"
    >
      <path d="M5 12h14" />
    </svg>
  );
}

function IconBolsa() {
  return (
    <svg
      className="h-7 w-7"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      aria-hidden="true"
    >
      <path d="M4 7h16M6 7l1 13h10l1-13M9 7V5a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function IconWhatsApp() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.5 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1-.4-.1-1-.3-1.6-.6-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.8 0-1.3.7-2 .9-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.1.1.3 0 .5l-.4.5-.3.3c-.1.1-.3.3-.1.5.1.3.7 1.1 1.4 1.7.9.8 1.7 1.1 2 1.2.2.1.4.1.5-.1l.7-.8c.2-.2.3-.2.5-.1l1.9.9c.2.1.4.2.4.3.1.1.1.6-.1 1.1Z" />
    </svg>
  );
}
