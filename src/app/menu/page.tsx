import MenuPublico from "@/components/publico/menu-publico";
import { LOCAL } from "@/lib/config-local";
import { CATEGORIAS, PRODUCTOS_MUESTRA } from "@/lib/datos-muestra";
import { avisoCerrado, estadoDeAtencion } from "@/lib/horarios";

export const metadata = {
  title: "Menú — Verde Oliva",
  description: "Elegí del menú y pedí por WhatsApp. Pagás al recibir.",
};

// El estado "abierto/cerrado" depende de la hora actual → render dinámico.
export const dynamic = "force-dynamic";

export default function MenuPage() {
  // TODO: cuando esté la DB, traer los productos disponibles desde la capa de
  // datos (Server Component) en lugar de los datos de muestra.
  const estado = estadoDeAtencion(LOCAL.horarios, LOCAL.cerradoHoy, new Date());
  const local = {
    nombre: LOCAL.nombre,
    zona: LOCAL.zona,
    whatsapp: LOCAL.whatsapp,
    costoEnvioCentavos: LOCAL.costoEnvioCentavos,
    abierto: estado.abierto,
  };
  return (
    <MenuPublico
      productos={PRODUCTOS_MUESTRA}
      categorias={CATEGORIAS}
      local={local}
      aviso={avisoCerrado(estado)}
    />
  );
}
