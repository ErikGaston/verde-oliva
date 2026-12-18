import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db } from '../src/lib/db';
import { usuarios } from '../src/lib/db/schema';

// Carga el .env sin dependencias (Node 20.12+). Si no existe, seguimos con lo
// que ya esté en el entorno.
process.loadEnvFile?.('.env');

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    console.error(
      'Definí SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD (en el .env o inline) antes de sembrar.',
    );
    process.exit(1);
  }

  const [existente] = await db
    .select()
    .from(usuarios)
    .where(eq(usuarios.email, email))
    .limit(1);

  if (existente) {
    console.log(
      `Ya existe un usuario con email ${email} (id ${existente.id}). No se crea otro.`,
    );
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [creado] = await db
    .insert(usuarios)
    .values({
      nombre: process.env.SEED_ADMIN_NOMBRE ?? 'Administrador',
      email,
      passwordHash,
      rol: 'admin',
    })
    .returning();

  console.log(`Usuario admin creado: ${creado.email} (id ${creado.id}).`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
