import { auth } from '@/auth';
import { novedadesPedidos } from '@/lib/db/pedidos';

// Consulta liviana de la cola (VO-32): la lista la pide cada pocos segundos para
// saber si cambió algo, sin volver a traer todos los pedidos. Verifica la sesión acá
// adentro, como todo route handler del admin.
export async function GET(): Promise<Response> {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: 'Sin sesión.' }, { status: 401 });
  }
  return Response.json(await novedadesPedidos(), { headers: { 'Cache-Control': 'no-store' } });
}
