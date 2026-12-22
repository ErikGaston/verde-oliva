import MenuPublico from "@/components/publico/menu-publico";
import { LOCAL } from "@/lib/config-local";
import { CATEGORIAS, PRODUCTOS_MUESTRA } from "@/lib/datos-muestra";

export const metadata = {
  title: "Menú — Verde Oliva",
  description: "Elegí del menú y pedí por WhatsApp. Pagás al recibir.",
};

export default function MenuPage() {
  // TODO: cuando esté la DB, traer los productos disponibles desde la capa de
  // datos (Server Component) en lugar de los datos de muestra.
  // El estado "abierto/cerrado" lo calcula un client component con la hora real.
  const local = {
    nombre: LOCAL.nombre,
    zona: LOCAL.zona,
    whatsapp: LOCAL.whatsapp,
    costoEnvioCentavos: LOCAL.costoEnvioCentavos,
    horarios: LOCAL.horarios,
    cerradoHoy: LOCAL.cerradoHoy,
  };
  return (
    <MenuPublico
      productos={PRODUCTOS_MUESTRA}
      categorias={CATEGORIAS}
      local={local}
    />
  );
}
