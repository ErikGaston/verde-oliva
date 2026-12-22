import { connection } from "next/server";
import Landing from "@/components/publico/landing";
import { LOCAL } from "@/lib/config-local";
import { avisoCerrado, estadoDeAtencion, textoHorario } from "@/lib/horarios";

export default async function Home() {
  // El estado "abierto/cerrado" depende de la hora actual → render en el momento
  // del pedido (connection() es la forma compatible con Cache Components).
  await connection();
  const estado = estadoDeAtencion(LOCAL.horarios, LOCAL.cerradoHoy, new Date());
  const local = {
    nombre: LOCAL.nombre,
    zona: LOCAL.zona,
    ciudad: LOCAL.ciudad,
    repartoTexto: LOCAL.repartoTexto,
    tagline: LOCAL.tagline,
    horarioTexto: textoHorario(LOCAL.horarios),
    horarioDetalle: LOCAL.horarioDetalle,
    whatsapp: LOCAL.whatsapp,
    telefonoDisplay: LOCAL.telefonoDisplay,
    abierto: estado.abierto,
  };
  return <Landing local={local} aviso={avisoCerrado(estado)} />;
}
