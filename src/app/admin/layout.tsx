import type { ReactNode } from 'react';

// Layout base del admin. La protección de /admin la aplica el middleware
// (src/middleware.ts) junto con auth() en cada Server Action / route handler;
// este layout no vuelve a chequear sesión. El shell táctil completo (navegación,
// accesos, 1366×768) se construye en VO-4.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
