import MenuPublico from "@/components/publico/menu-publico";
import { LOCAL } from "@/lib/config-local";
import { CATEGORIAS, PRODUCTOS_MUESTRA } from "@/lib/datos-muestra";

export default function Home() {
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
