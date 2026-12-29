import { connection } from "next/server";
import Landing from "@/components/publico/landing";
import { LOCAL } from "@/lib/config-local";
import { CONFIGURACION_INICIAL, obtenerConfiguracion } from "@/lib/db/configuracion";
import { estadoDeAtencion, textoHorario } from "@/lib/horarios";
import { telefonoLegible } from "@/lib/telefono";

// Los datos del local se editan en el admin, así que la página se arma en cada
// request (es una consulta por clave primaria). Va sin Suspense a propósito: el HTML
// sale completo, sin un "Cargando…" en la puerta de entrada del sitio.
export const instant = false;

export default async function Home() {
  await connection();
  // La landing tiene que abrir aunque la base no responda: en ese caso muestra los
  // datos iniciales del local.
  const config = await obtenerConfiguracion().catch((error: unknown) => {
    console.error("Landing: no se pudo leer la configuración", error);
    return CONFIGURACION_INICIAL;
  });

  const local = {
    nombre: config.nombre,
    zona: LOCAL.zona,
    ciudad: LOCAL.ciudad,
    direccion: config.direccion,
    mapaUrl: LOCAL.mapaUrl,
    mapaCoords: LOCAL.mapaCoords,
    repartoTexto: LOCAL.repartoTexto,
    tagline: LOCAL.tagline,
    horarioTexto: textoHorario(config.horarios),
    // El detalle es de ejemplo: deja de mostrarse cuando se carga el horario real.
    horarioDetalle: config.guardadaEn ? "" : LOCAL.horarioDetalle,
    whatsapp: config.whatsapp,
    telefonoDisplay: telefonoLegible(config.whatsapp),
    telefono2Display: LOCAL.telefono2Display,
    horarios: config.horarios,
    cerradoHoy: config.cerradoHoy,
    estado: estadoDeAtencion(config.horarios, config.cerradoHoy, new Date()),
  };
  return <Landing local={local} />;
}
