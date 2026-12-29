import { Suspense } from "react";
import MenuPublico from "@/components/publico/menu-publico";
import { LOCAL } from "@/lib/config-local";
import { db } from "@/lib/db";
import { listarAdicionalesActivos } from "@/lib/db/adicionales";
import { obtenerConfiguracion } from "@/lib/db/configuracion";
import { productos as productosTable, rubros } from "@/lib/db/schema";
import { listarZonasActivas } from "@/lib/db/zonas";
import type { ProductoMenu } from "@/lib/menu";
import { asc, eq } from "drizzle-orm";
import { connection } from "next/server";

export const metadata = {
  title: "Menú — Verde Oliva",
  description: "Elegí del menú y pedí por WhatsApp. Pagás al recibir.",
};

export default function MenuPage() {
  // El menú se arma con los productos reales de la base en cada request. Bajo
  // cacheComponents la lectura dinámica va dentro de un límite de Suspense: el
  // shell se prerenderiza y el contenido se transmite en el request (no se
  // prerenderiza en build, donde no hay DATABASE_URL).
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center bg-cream text-[14px] text-muted">
          Cargando menú…
        </div>
      }
    >
      <MenuContenido />
    </Suspense>
  );
}

async function MenuContenido() {
  // `connection()` marca la lectura como dependiente del request — reemplaza a
  // `export const dynamic`, incompatible con cacheComponents.
  await connection();

  const rubrosActivos = await db
    .select({ id: rubros.id, nombre: rubros.nombre })
    .from(rubros)
    .where(eq(rubros.activo, true))
    .orderBy(asc(rubros.posicion), asc(rubros.nombre));

  const items = await db
    .select({
      id: productosTable.id,
      nombre: productosTable.nombre,
      descripcion: productosTable.descripcion,
      precioCentavos: productosTable.precioCentavos,
      rubroId: productosTable.rubroId,
    })
    .from(productosTable)
    .where(eq(productosTable.disponible, true))
    .orderBy(asc(productosTable.posicion), asc(productosTable.id));

  const nombreDeRubro = new Map(rubrosActivos.map((r) => [r.id, r.nombre]));
  const categorias = rubrosActivos.map((r) => r.nombre);

  const productosMenu: ProductoMenu[] = items.flatMap((p) => {
    const categoria = p.rubroId === null ? undefined : nombreDeRubro.get(p.rubroId);
    if (!categoria) return [];
    return [
      {
        id: p.id,
        nombre: p.nombre,
        descripcion: p.descripcion ?? "",
        categoria,
        precioCentavos: p.precioCentavos,
      },
    ];
  });

  const [config, adicionales, zonas] = await Promise.all([
    obtenerConfiguracion(),
    listarAdicionalesActivos(),
    listarZonasActivas(),
  ]);
  const local = {
    nombre: config.nombre,
    zona: LOCAL.zona,
    whatsapp: config.whatsapp,
    minimoPedidoCentavos: config.minimoPedidoCentavos,
    horarios: config.horarios,
    cerradoHoy: config.cerradoHoy,
  };

  return (
    <MenuPublico
      productos={productosMenu}
      categorias={categorias}
      adicionales={adicionales}
      zonas={zonas}
      local={local}
    />
  );
}
