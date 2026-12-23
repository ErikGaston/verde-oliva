// Libreta de clientes (VO-26). Lógica pura, sin acceso a datos. La libreta NO es
// una tabla: se DERIVA de los pedidos pasados agrupando por teléfono. Al tomar un
// pedido, reconocer el teléfono permite autocompletar nombre y dirección de la
// última vez. Datos personales: solo para preparar el pedido (Ley 25.326).

/** Pedido pasado del que se puede sacar un contacto. */
export interface PedidoCliente {
  clienteNombre: string | null;
  clienteTelefono: string | null;
  direccion: string | null;
  fecha: Date;
}

/** Un cliente de la libreta, derivado del pedido más reciente de ese teléfono. */
export interface ClienteLibreta {
  telefono: string; // normalizado (solo dígitos) — es la clave de match
  telefonoMostrado: string; // como se cargó la última vez (con espacios/guiones)
  nombre: string;
  direccion: string | null;
  vistoEn: Date; // fecha del pedido más reciente
  pedidos: number; // cuántos pedidos tiene este teléfono
}

/** Teléfono solo con dígitos, para comparar sin importar espacios ni guiones. */
export function normalizarTelefono(telefono: string): string {
  return telefono.replace(/\D/g, '');
}

/**
 * Arma la libreta a partir de pedidos pasados: agrupa por teléfono normalizado y
 * toma nombre/dirección del pedido más reciente. Ignora pedidos sin teléfono o sin
 * nombre (no sirven para autocompletar). Ordena por visto más reciente.
 */
export function armarLibreta(pedidos: PedidoCliente[]): ClienteLibreta[] {
  const map = new Map<string, ClienteLibreta>();
  for (const p of pedidos) {
    if (!p.clienteTelefono || !p.clienteNombre) continue;
    const telefono = normalizarTelefono(p.clienteTelefono);
    if (telefono === '') continue;

    const previo = map.get(telefono);
    if (!previo) {
      map.set(telefono, {
        telefono,
        telefonoMostrado: p.clienteTelefono,
        nombre: p.clienteNombre,
        direccion: p.direccion,
        vistoEn: p.fecha,
        pedidos: 1,
      });
      continue;
    }
    previo.pedidos += 1;
    // El pedido más reciente manda nombre/dirección/teléfono mostrado.
    if (p.fecha.getTime() > previo.vistoEn.getTime()) {
      previo.telefonoMostrado = p.clienteTelefono;
      previo.nombre = p.clienteNombre;
      previo.direccion = p.direccion;
      previo.vistoEn = p.fecha;
    }
  }
  return [...map.values()].sort((a, b) => b.vistoEn.getTime() - a.vistoEn.getTime());
}

/**
 * Busca en la libreta un cliente cuyo teléfono coincida EXACTO (normalizado) con el
 * tipeado. Devuelve null si el teléfono está vacío o no hay match.
 */
export function buscarClientePorTelefono(
  telefono: string,
  libreta: ClienteLibreta[],
): ClienteLibreta | null {
  const buscado = normalizarTelefono(telefono);
  if (buscado === '') return null;
  return libreta.find((c) => c.telefono === buscado) ?? null;
}
