import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import QRCode from 'qrcode';
import { auth } from '@/auth';
import { listarCartaVisor } from '@/lib/db/carta';
import { CONFIGURACION_INICIAL, obtenerConfiguracion } from '@/lib/db/configuracion';
import { construirSecuenciaVisor } from '@/lib/mostrador/carrusel';
import { telefonoLegible } from '@/lib/telefono';
import { Visor } from './_components/visor';

export const metadata: Metadata = {
  title: 'Visor al cliente · Verde Oliva',
};

// Como la landing: se arma en cada request (lee la configuración) y va sin Suspense
// para que la pantalla salga completa, sin un "Cargando…" de por medio.
export const instant = false;

export default async function MostradorPage() {
  await connection();
  // Está fuera del grupo (panel): el proxy ya protege /admin, pero igual chequeamos
  // la sesión acá (no alcanza con esconder la ruta).
  const session = await auth();
  if (!session?.user) redirect('/admin/login');

  // El visor corre toda la noche en la 2ª pantalla: si la base no responde en un request,
  // muestra los datos iniciales / sin carta en vez de caer al error boundary (como la landing).
  const [config, carta] = await Promise.all([
    obtenerConfiguracion().catch((error: unknown) => {
      console.error('Visor: no se pudo leer la configuración', error);
      return CONFIGURACION_INICIAL;
    }),
    listarCartaVisor().catch((error: unknown) => {
      console.error('Visor: no se pudo leer la carta', error);
      return [];
    }),
  ]);
  const secuencia = construirSecuenciaVisor(carta);
  const urlWa = `https://wa.me/${config.whatsapp}`;
  // QR generado en el servidor, una sola vez. Colores de la marca (tinta sobre crema).
  const qrSvg = await QRCode.toString(urlWa, {
    type: 'svg',
    margin: 0,
    color: { dark: '#26231d', light: '#faf7f0' },
  });

  return (
    <Visor
      nombre={config.nombre}
      whatsappDisplay={telefonoLegible(config.whatsapp)}
      qrSvg={qrSvg}
      secuencia={secuencia}
    />
  );
}
