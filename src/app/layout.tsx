import type { Metadata } from "next";
import { Bricolage_Grotesque, Space_Grotesk } from "next/font/google";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  weight: ["500", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
});

const TITULO = "Verde Oliva — Casa de comidas en Villa Parque Santa Ana, Córdoba";
const DESCRIPCION =
  "Casa de comidas en Villa Parque Santa Ana, Córdoba: lomos, pizzas, empanadas y papas recién hechos día y noche. Armá tu pedido y enviálo por WhatsApp. Pagás al recibir.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITULO,
  description: DESCRIPCION,
  applicationName: "Verde Oliva",
  keywords: [
    "Verde Oliva",
    "casa de comidas",
    "rotisería",
    "lomos",
    "pizzas",
    "empanadas",
    "papas fritas",
    "delivery",
    "comida a domicilio",
    "Villa Parque Santa Ana",
    "Córdoba",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: SITE_URL,
    siteName: "Verde Oliva",
    title: TITULO,
    description: DESCRIPCION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRIPCION,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-AR"
      className={`${bricolage.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
