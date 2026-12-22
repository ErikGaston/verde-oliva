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
  return (
    <MenuPublico
      productos={PRODUCTOS_MUESTRA}
      categorias={CATEGORIAS}
      local={LOCAL}
    />
  );
}
