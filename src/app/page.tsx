import Landing from "@/components/publico/landing";
import { LOCAL } from "@/lib/config-local";
import { textoHorario } from "@/lib/horarios";

export default function Home() {
  // textoHorario es puro (no depende de la hora) → la página prerenderiza. El
  // estado "abierto/cerrado" lo calcula un client component con la hora real.
  const local = {
    nombre: LOCAL.nombre,
    zona: LOCAL.zona,
    ciudad: LOCAL.ciudad,
    direccion: LOCAL.direccion,
    mapaUrl: LOCAL.mapaUrl,
    mapaCoords: LOCAL.mapaCoords,
    repartoTexto: LOCAL.repartoTexto,
    tagline: LOCAL.tagline,
    horarioTexto: textoHorario(LOCAL.horarios),
    horarioDetalle: LOCAL.horarioDetalle,
    whatsapp: LOCAL.whatsapp,
    telefonoDisplay: LOCAL.telefonoDisplay,
    telefono2Display: LOCAL.telefono2Display,
    horarios: LOCAL.horarios,
    cerradoHoy: LOCAL.cerradoHoy,
  };
  return <Landing local={local} />;
}
