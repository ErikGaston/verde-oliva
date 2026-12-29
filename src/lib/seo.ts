import { LOCAL } from "./config-local";
import type { DiaSemana, HorarioSemanal } from "./horarios";

// Dominio de producción. Sirve de base para URLs absolutas (Open Graph, canónicas,
// sitemap) y para los datos estructurados.
export const SITE_URL = "https://somosverdeoliva.com.ar";

const INSTAGRAM = "https://www.instagram.com/verde.oliva1";

const DIAS_SCHEMA: Record<DiaSemana, string> = {
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
};

const DIAS: readonly DiaSemana[] = [0, 1, 2, 3, 4, 5, 6];

function aHoraHHMM(minutos: number): string {
  const h = Math.floor(minutos / 60) % 24;
  const m = minutos % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Traduce los tramos de atención (minutos desde medianoche) al formato de
// schema.org. Un tramo que cruza la medianoche (closes < opens) es válido y Google
// lo interpreta como cierre al día siguiente.
function especificacionHorarios(horarios: HorarioSemanal) {
  return DIAS.flatMap((dia) =>
    horarios[dia].map((tramo) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DIAS_SCHEMA[dia]}`,
      opens: aHoraHHMM(tramo.abreMin),
      closes: aHoraHHMM(tramo.cierraMin),
    })),
  );
}

// Datos estructurados Restaurant (JSON-LD) para la landing. Google los usa para
// entender que es un local de comida y mostrarlo enriquecido (nombre, dirección,
// mapa, menú). Los horarios se emiten SOLO si son los reales cargados en el admin
// (`horariosReales`): hasta entonces los de ejemplo quedan fuera para no publicar
// un horario equivocado.
export function restauranteJsonLd(opciones: {
  nombre: string;
  direccion: string;
  whatsapp: string;
  horarios: HorarioSemanal;
  horariosReales: boolean;
}): Record<string, unknown> {
  const [lat, lng] = LOCAL.mapaCoords.split(",").map(Number);

  const datos: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${SITE_URL}/#restaurant`,
    name: opciones.nombre,
    description: LOCAL.tagline,
    url: SITE_URL,
    telephone: `+${opciones.whatsapp}`,
    image: `${SITE_URL}/icon.png`,
    logo: `${SITE_URL}/icon.png`,
    priceRange: "$$",
    servesCuisine: ["Lomos", "Pizzas", "Empanadas", "Comida argentina"],
    menu: `${SITE_URL}/menu`,
    acceptsReservations: false,
    address: {
      "@type": "PostalAddress",
      streetAddress: opciones.direccion,
      addressLocality: "Villa Parque Santa Ana",
      addressRegion: "Córdoba",
      postalCode: "X5101",
      addressCountry: "AR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: lat,
      longitude: lng,
    },
    hasMap: LOCAL.mapaUrl,
    sameAs: [INSTAGRAM],
  };

  if (opciones.horariosReales) {
    datos.openingHoursSpecification = especificacionHorarios(opciones.horarios);
  }

  return datos;
}
