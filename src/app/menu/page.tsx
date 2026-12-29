import { Suspense } from "react";
import { EsqueletoMenu } from "@/components/publico/esqueleto-menu";
import MenuPublico from "@/components/publico/menu-publico";
import { LOCAL } from "@/lib/config-local";
import { db } from "@/lib/db";
import { listarAdicionalesActivos } from "@/lib/db/adicionales";
import { obtenerConfiguracion } from "@/lib/db/configuracion";
import { productos as productosTable, rubros } from "@/lib/db/schema";
import { listarZonasActivas } from "@/lib/db/zonas";
import { estadoDeAtencion } from "@/lib/horarios";
import type { ProductoMenu } from "@/lib/menu";
import { asc, eq } from "drizzle-orm";
import { connection } from "next/server";

export const metadata = {
  title: "Menú — Verde Oliva | Casa de comidas en Villa Parque Santa Ana",
  description:
    "Mirá el menú de Verde Oliva: lomos, pizzas, empanadas y papas. Armá tu pedido y enviálo por WhatsApp. Pagás al recibir. Villa Parque Santa Ana, Córdoba.",
  alternates: { canonical: "/menu" },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: "https://somosverdeoliva.com.ar/menu",
    siteName: "Verde Oliva",
    title: "Menú — Verde Oliva",
    description:
      "Lomos, pizzas, empanadas y papas. Pedí por WhatsApp, pagás al recibir.",
  },
};

export default function MenuPage() {
  // El menú se arma con los productos reales de la base en cada request. Bajo
  // cacheComponents la lectura dinámica va dentro de un límite de Suspense: el
  // shell se prerenderiza y el contenido se transmite en el request (no se
  // prerenderiza en build, donde no hay DATABASE_URL).
  return (
    <Suspense fallback={<EsqueletoMenu />}>
      <MenuContenido />
    </Suspense>
  );
}

async function MenuContenido() {
  // `connection()` marca la lectura como dependiente del request — reemplaza a
  // `export const dynamic`, incompatible con cacheComponents.
  await connection();

  // Todas juntas: ninguna depende de otra.
  const [rubrosActivos, items, config, adicionales, zonas] = await Promise.all([
    db
      .select({ id: rubros.id, nombre: rubros.nombre })
      .from(rubros)
      .where(eq(rubros.activo, true))
      .orderBy(asc(rubros.posicion), asc(rubros.nombre)),
    db
      .select({
        id: productosTable.id,
        nombre: productosTable.nombre,
        descripcion: productosTable.descripcion,
        precioCentavos: productosTable.precioCentavos,
        rubroId: productosTable.rubroId,
      })
      .from(productosTable)
      .where(eq(productosTable.disponible, true))
      .orderBy(asc(productosTable.posicion), asc(productosTable.id)),
    obtenerConfiguracion(),
    listarAdicionalesActivos(),
    listarZonasActivas(),
  ]);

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

  const local = {
    nombre: config.nombre,
    zona: LOCAL.zona,
    whatsapp: config.whatsapp,
    minimoPedidoCentavos: config.minimoPedidoCentavos,
    horarios: config.horarios,
    cerradoHoy: config.cerradoHoy,
    estado: estadoDeAtencion(config.horarios, config.cerradoHoy, new Date()),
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
