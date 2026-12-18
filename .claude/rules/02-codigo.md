# Código de la app

## Qué skill cargar

| Si tocás… | Skill |
|---|---|
| Componentes, rutas (públicas o admin), data fetching, Server/Client, rendimiento | `nextjs-react` |
| Schema, migraciones de Drizzle, consultas a Postgres, modelo de datos | `datos-drizzle` |
| Cualquier UI: landing, catálogo, flujo de pedido, panel admin, estilos | `ui-ux` (manda sobre `ui-ux-pro-max`) |

## Convenciones

- **TypeScript estricto, sin `any`.**
- **Tailwind** con tokens de diseño centralizados (sin hex sueltos en componentes).
- **Server Components por defecto**; Client solo donde hay interacción real. Mutaciones con **Server
  Actions** o Route Handlers.
- **Dos zonas, dos reglas de acceso:**
  - Rutas **públicas** (`/`, catálogo): sin login y **sin escritura en la base**. El pedido se arma
    en el cliente y se **envía por WhatsApp** (deep link); la web no persiste el pedido. Sanitizar lo
    que se mete en el link/mensaje de WhatsApp.
  - Rutas **admin** (`/admin/...`): protegidas con Auth.js. Cada route handler y Server Action del
    admin **verifica la sesión** — no alcanza con esconder el link.
- **Mobile-first**: la parte pública la usa el cliente desde el celular. Probar a 360 px.
- **Español rioplatense** en todo texto visible.
- **Fechas y horas**: zona `America/Argentina/Cordoba`. Nunca calcular «hoy» con `toISOString()` (UTC).
- **Dinero**: nunca `float`. Enteros en centavos (o `numeric` en Postgres), no el `int` de pesos
  enteros que usaba el legacy.
- Lógica pura (cálculos de total del pedido, validaciones) en funciones separadas y con test.

## Antes de dar algo por terminado

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Si algo falla, se dice con el output. Si se cambió un hecho documentado, se actualiza `docs/`.

## Git

- El repo es `verde-oliva/` (remoto `github.com/ErikGaston/verde-oliva`).
- Si Railway queda conectado al repo, **un push a la rama de deploy despliega**. Mientras eso no esté
  confirmado, tratá el push como potencialmente productivo: **no se hace push sin pedido explícito de
  Erik**.
- Commits solo cuando Erik lo pide. Mensajes en español, imperativo, con prefijo (`Feat:`, `Fix:`,
  `Docs:`, `Refactor:`). Si hay cambios sin commitear de otra tarea, avisar antes de mezclar.
- Tests de lógica pura: toda función de cálculo/validación nueva lleva su test.

## El legacy no se toca

`VerdeOliva/` (C#/WinForms) es referencia de solo lectura. No se compila, no se edita, no se migra su
código: se lee para entender el dominio.
