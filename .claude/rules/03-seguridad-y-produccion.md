# Seguridad y producción

## Producción no se toca sin pedido explícito

- **Railway** (app Next + Postgres): nada de deploy, cambios de variables de entorno ni SQL contra la
  base de producción sin que Erik lo pida en esa conversación.
- **Base de datos**: las migraciones de Drizzle se **escriben**, no se aplican a producción sin pedido.
  Los SQL de las skills son **borradores**.
- **Tope de gasto**: Railway no tiene límite automático. El proyecto arranca en Hobby con un
  **usage limit (~USD 15-20)**; si se propone subirlo, se dice el porqué y el nuevo techo.

## Secretos

- **No abrir `.env` / `.env.local`** ni copiar valores de variables de entorno. Se citan solo por
  nombre (`DATABASE_URL`, `AUTH_SECRET`, etc.).
- Ningún secreto ni connection string llega al cliente: viven en el servidor (Server Components,
  Route Handlers, Server Actions). Nada de `NEXT_PUBLIC_` para algo sensible.
- Nunca loguear secretos ni el connection string en producción.

## Autenticación del admin

- El panel admin se protege con **Auth.js**. La verificación va en el servidor (cada route handler /
  Server Action del admin chequea la sesión), no solo escondiendo la ruta en el front.
- Las contraseñas se guardan **hasheadas** (bcrypt/argon2), nunca en texto plano como hacía la tabla
  `Usuario` del legacy.

## Datos de los clientes finales

La **web pública no recolecta ni guarda** datos personales: el cliente manda su pedido **por
WhatsApp**, con sus datos, por fuera de nuestra base. En el sistema, los datos de contacto/entrega
(nombre, teléfono, dirección) los carga el **operador** al tomar el pedido (Ley 25.326). Reglas:

- Se guarda **solo lo necesario** para preparar y entregar el pedido. Nada de datos de más.
- No se loguean teléfonos ni direcciones completas en producción.
- No se exponen pedidos de un cliente a otro ni al público: el detalle de un pedido se ve solo en el
  admin, nunca listando todo hacia afuera.
- Antes de cualquier uso de estos datos fuera de preparar el pedido (marketing, etc.): se consulta con
  Erik.

## Validación de input

- **Admin**: todo lo que carga el operador (producto, pedido, cantidades, datos de contacto) se
  **valida y sanitiza en el servidor** antes de tocar la base. Consultas siempre por el ORM /
  parametrizadas — nunca SQL armado con strings.
- **Público**: no escribe en la base; su salida es un **mensaje de WhatsApp**. Sanitizar lo que se
  inserta en el deep link para no romper la URL ni inyectar contenido en el mensaje.
