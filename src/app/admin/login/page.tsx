import type { Metadata } from 'next';
import Image from 'next/image';
import { FormularioLogin } from './_components/formulario-login';

export const metadata: Metadata = {
  title: 'Ingresar · Verde Oliva',
  robots: { index: false, follow: false },
};

// Login del admin. Diseño aprobado: docs/benchmark/mockups/diseno-final/admin-login.html (A1).
// Pensado para la POS táctil 1366×768; en pantallas chicas el panel de marca se
// oculta y queda sólo el formulario. La protección de /admin la aplica el middleware.
export default function LoginPage() {
  return (
    <main className="flex min-h-dvh bg-olive-800">
      {/* Panel de marca — oculto en pantallas chicas */}
      <section className="relative hidden w-[46%] flex-col justify-between overflow-hidden p-12 text-cream lg:flex">
        <div
          className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-olive-700/50"
          aria-hidden
        />
        <div className="relative flex items-center gap-3">
          <Image
            src="/img/logo.png"
            alt="Verde Oliva"
            width={48}
            height={48}
            className="h-12 w-12 rounded-full object-cover"
          />
          <span className="font-display text-[22px] font-extrabold">Verde Oliva</span>
        </div>
        <div className="relative">
          <h1 className="font-display text-[44px] font-extrabold leading-[1.05] tracking-tight">
            Panel del
            <br />
            local
          </h1>
          <p className="mt-3 max-w-sm text-[16px] text-cream/70">
            Tomá pedidos, gestioná el menú y mirá las ventas. Todo desde la terminal del local.
          </p>
        </div>
        <p className="relative text-[13px] text-cream/50">Uso interno · Verde Oliva</p>
      </section>

      {/* Panel del formulario */}
      <section className="grid flex-1 place-items-center bg-cream px-6 lg:rounded-l-[32px]">
        <div className="w-full max-w-[380px]">
          <h2 className="font-display text-[28px] font-extrabold tracking-tight text-ink">
            Ingresar
          </h2>
          <p className="mt-1 text-[14px] text-muted">Entrá con tu usuario del local.</p>
          <FormularioLogin />
          <p className="mt-6 text-center text-[12.5px] text-muted">
            ¿Olvidaste la contraseña? Pedísela al administrador.
          </p>
        </div>
      </section>
    </main>
  );
}
