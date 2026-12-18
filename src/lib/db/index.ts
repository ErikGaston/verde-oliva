import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Inicialización perezosa: importar este módulo NO abre la conexión ni falla si
// todavía no hay DATABASE_URL. Es necesario para que `next build` no reviente al
// recolectar las rutas que importan la base. El cliente se crea en el primer
// uso real de `db`.
const globalForDb = globalThis as unknown as {
  _pgClient?: ReturnType<typeof postgres>;
};

let dbSingleton: PostgresJsDatabase<typeof schema> | undefined;

function getDb(): PostgresJsDatabase<typeof schema> {
  if (dbSingleton) return dbSingleton;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('Falta DATABASE_URL en el entorno');
  }
  // En dev, Next recarga los módulos en cada cambio; reutilizar el cliente a
  // través de globalThis evita abrir una conexión nueva por recarga.
  // `prepare: false` es compatible con conexiones pooled (Neon/pgbouncer).
  const client =
    globalForDb._pgClient ?? postgres(connectionString, { prepare: false });
  if (process.env.NODE_ENV !== 'production') {
    globalForDb._pgClient = client;
  }
  dbSingleton = drizzle(client, { schema });
  return dbSingleton;
}

export const db = new Proxy({} as PostgresJsDatabase<typeof schema>, {
  get(_target, prop, receiver) {
    return Reflect.get(getDb(), prop, receiver);
  },
});
