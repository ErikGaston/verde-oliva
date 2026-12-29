import type { Metadata } from 'next';
import { EncabezadoVolver } from '../../_components/encabezado-volver';
import { FormUsuario } from '../_components/form-usuario';

export const metadata: Metadata = { title: 'Nuevo usuario · Verde Oliva' };

export default function NuevoUsuarioPage() {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <EncabezadoVolver href="/admin/usuarios" volverA="usuarios" titulo="Nuevo usuario">
        Dale acceso al admin a alguien del staff.
      </EncabezadoVolver>

      <div className="flex flex-1 flex-col px-7 pb-7 celular:px-4 celular:pb-6">
        <FormUsuario />
      </div>
    </div>
  );
}
