import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db } from '../src/lib/db';
import { adicionales, productos, rubros, usuarios } from '../src/lib/db/schema';

// Carga el .env en desarrollo local (Node 20.12+). En Railway/CI las variables
// vienen del entorno, no de un archivo: `loadEnvFile` LANZA si el .env no existe,
// por eso va envuelto en try/catch (si no, el seed revienta en el deploy).
try {
  process.loadEnvFile?.('.env');
} catch {
  // Sin archivo .env: seguimos con lo que ya esté en process.env.
}

// Los precios de la carta están en pesos enteros (sin centavos). La base guarda
// centavos (ver schema): pesos * 100. La carta real está en docs/producto/carta.md.
const centavos = (pesos: number) => pesos * 100;

async function seedAdmin() {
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

// --- Catálogo real (carta del local, docs/producto/carta.md) ----------------

interface ItemCarta {
  nombre: string;
  desc: string;
  pesos: number;
}

// Pizzas: cada variedad existe entera y media con precio propio (decisión del
// modelo: dos productos por variedad, no una variante de tamaño). La descripción
// es la misma para ambas; se generan las dos listas desde acá.
const PIZZAS: { nombre: string; desc: string; entera: number; media: number }[] =
  [
    { nombre: 'Muzzarela', desc: 'Masa casera, salsa de tomate, muzzarela y orégano.', entera: 9700, media: 5000 },
    { nombre: 'Muzza huevo', desc: 'Muzzarela, huevo y orégano.', entera: 11400, media: 7100 },
    { nombre: 'Muzza morrón', desc: 'Muzzarela y morrón.', entera: 11400, media: 6800 },
    { nombre: 'Muzza anchoas', desc: 'Muzzarela y anchoa.', entera: 12700, media: 7400 },
    { nombre: 'Muzza mha', desc: 'Muzzarela, huevo, anchoa y morrón.', entera: 14200, media: 8200 },
    { nombre: 'Especial j', desc: 'Muzzarela y fetas de jamón.', entera: 11700, media: 7100 },
    { nombre: 'Especial j. huevo', desc: 'Muzzarela, fetas de jamón, huevo y orégano.', entera: 12100, media: 7300 },
    { nombre: 'Especial j. morrón', desc: 'Muzzarela, fetas de jamón y morrón.', entera: 12100, media: 7500 },
    { nombre: 'Especial j. anchoas', desc: 'Muzzarela, fetas de jamón y anchoa.', entera: 13400, media: 7600 },
    { nombre: 'Especial j.m. huevo', desc: 'Muzzarela, fetas de jamón, huevo y morrón.', entera: 14600, media: 7800 },
    { nombre: 'Especial j.m. anchoa', desc: 'Muzzarela, fetas de jamón, anchoa y morrón.', entera: 14400, media: 8100 },
    { nombre: 'Especial j.m.h. anchoa', desc: 'Muzzarela, fetas de jamón, huevo, anchoa y morrón.', entera: 14900, media: 8100 },
    { nombre: 'Calabresa', desc: 'Muzzarela, fetas de salame y morrón.', entera: 12200, media: 7400 },
    { nombre: 'Fugazzeta', desc: 'Masa casera, cebolla rehogada, muzzarela y orégano.', entera: 12700, media: 7600 },
    { nombre: 'Roquefort', desc: 'Muzzarela, roquefort y morrón.', entera: 13500, media: 7400 },
    { nombre: 'Provenzal', desc: 'Muzzarela, rodajas de tomate y provenzal fresca.', entera: 12400, media: 7600 },
    { nombre: 'Marinera', desc: 'Muzzarela, huevo rallado, salsa golf y olivas.', entera: 12200, media: 7200 },
    { nombre: 'Milo', desc: 'Muzzarela, choclo y morrón.', entera: 12000, media: 7100 },
    { nombre: 'Rúcula', desc: 'Muzzarela, rúcula fresca, jamón crudo, queso rallado y olivas negras.', entera: 15500, media: 8200 },
    { nombre: 'Ananá', desc: 'Muzzarela, jamón, rodajas de ananá, azúcar negra, morrones, guindillas y olivas negras.', entera: 16500, media: 8600 },
    { nombre: 'Palmito', desc: 'Muzzarela, jamón, rodajas de palmito, salsa golf, morrones y olivas negras.', entera: 16500, media: 8600 },
    { nombre: 'Champiñón', desc: 'Muzzarela, roquefort, fetas de jamón, champiñones, aceite de oliva y morrón.', entera: 16500, media: 8200 },
    { nombre: 'Vienesa', desc: 'Muzzarela, salchicha, huevo, savora y morrón.', entera: 14400, media: 7600 },
    { nombre: 'Napolitana', desc: 'Muzzarela, rodajas de tomate, huevo rallado y orégano.', entera: 12400, media: 7600 },
  ];

// Empanadas: por docena y por media docena (dos productos por sabor).
const EMPANADAS: { nombre: string; docena: number; media: number; frita: boolean }[] =
  [
    { nombre: 'árabes', docena: 16000, media: 8500, frita: false },
    { nombre: 'criollas saladas', docena: 16000, media: 8500, frita: false },
    { nombre: 'criollas dulces', docena: 16000, media: 8500, frita: false },
    { nombre: 'jamón y queso', docena: 16000, media: 8500, frita: false },
    { nombre: 'pollo', docena: 16000, media: 8500, frita: false },
    { nombre: 'matambre', docena: 18000, media: 9300, frita: true },
    { nombre: 'carne a cuchillo', docena: 18000, media: 9300, frita: true },
  ];

const CATALOGO: Record<string, ItemCarta[]> = {
  Lomos: [
    { nombre: 'Lomos de ternera', desc: 'Pan, mayo casera, lechuga, tomate, bife de ternera, jamón, queso y huevo frito.', pesos: 16000 },
    { nombre: 'Lomo de pollo', desc: 'Pan, mayo casera, mostaza, lechuga, tomate, pechuga de pollo, jamón, queso y huevo frito.', pesos: 15000 },
    { nombre: 'Lomo de ternera simple', desc: 'Pan, mayo casera, lechuga, tomate, bife de ternera, jamón y queso.', pesos: 14000 },
    { nombre: 'Lomo de pollo simple', desc: 'Pan, mayo casera, mostaza, lechuga, tomate, pechuga de pollo, jamón y queso.', pesos: 13500 },
    { nombre: 'Lomo vegetariano', desc: 'Pan, mayo casera, lechuga, tomate, huevo, cebolla, palmito, champiñones, roquefort, choclo, morrón y queso.', pesos: 17000 },
    { nombre: 'Lomo verdeoliva', desc: 'Pan, mayo casera, lechuga, tomate, bife de ternera, huevo, cebolla, palmito, champiñones, roquefort, choclo, morrón, jamón y queso.', pesos: 18000 },
  ],
  Hamburguesas: [
    { nombre: 'Hamburguesa completos', desc: 'Pan de hamburguesa, mayo casera, lechuga, tomate, medallón, queso y huevo.', pesos: 11500 },
    { nombre: 'Hamburguesa simple', desc: 'Pan de hamburguesa, mayo casera, lechuga, tomate, medallón, queso (sin papas fritas).', pesos: 10000 },
    { nombre: 'Hamburguesa doble', desc: 'Pan de hamburguesa, mayo casera, lechuga, tomate, doble medallón, queso y huevo.', pesos: 13500 },
    { nombre: 'Hamburguesa con chedar', desc: 'Pan de hamburguesa, mayo casera, lechuga, tomate, medallón, queso, huevo y chedar.', pesos: 12500 },
  ],
  'Sandwiches de milanesa': [
    { nombre: 'Sandwich de milanesa', desc: 'Pan, mayo casera, lechuga, tomate, milanesa de carne, jamón, queso y huevo frito.', pesos: 14000 },
    { nombre: 'Sandwich de mila verdeoliva', desc: 'Pan, mayo casera, lechuga, tomate, milanesa de carne, huevo, cebolla, palmito, champiñones, roquefort, choclo, morrón, jamón y queso.', pesos: 15000 },
  ],
  'Milanesas al plato': [
    { nombre: 'Milanesa al plato', desc: 'Milanesa de carne. Acompañamiento a elección: ensalada (lechuga, tomate y huevo) o papas fritas.', pesos: 9000 },
    { nombre: 'Milanesa napolitana al plato', desc: 'Milanesa con salsa de tomate, muzzarela y tomate en rodajas. Acompañamiento a elección: ensalada o papas fritas.', pesos: 10500 },
    { nombre: 'Milanesa a caballo al plato', desc: 'Milanesa con dos huevos fritos. Acompañamiento a elección: ensalada o papas fritas.', pesos: 10500 },
  ],
  Tostados: [
    { nombre: 'Tostado completo', desc: 'Pan, mayo casera, jamón y queso, con papas.', pesos: 9700 },
    { nombre: 'Tostado simple', desc: 'Pan, mayo casera, jamón y queso, sin papas.', pesos: 7900 },
  ],
  Papas: [
    { nombre: 'Porción de papas', desc: 'Porción.', pesos: 7400 },
    { nombre: 'Media porción de papas', desc: 'Media porción.', pesos: 3800 },
    { nombre: 'Papas con chedar, verdeo y panceta', desc: 'Porción de papas con chedar, verdeo y panceta.', pesos: 9200 },
    { nombre: 'Papas con chedar', desc: 'Porción de papas con chedar.', pesos: 8500 },
    { nombre: 'Papas con huevo', desc: 'Porción de papas con huevo.', pesos: 8500 },
  ],
  Pizzas: PIZZAS.map((p) => ({ nombre: p.nombre, desc: p.desc, pesos: p.entera })),
  'Medias pizzas': PIZZAS.map((p) => ({ nombre: `Media ${p.nombre}`, desc: p.desc, pesos: p.media })),
  Empanadas: EMPANADAS.flatMap((e) => {
    const fritas = e.frita ? ' Fritas.' : '';
    return [
      { nombre: `Docena de ${e.nombre}`, desc: `Por docena.${fritas}`, pesos: e.docena },
      { nombre: `Media docena de ${e.nombre}`, desc: `Por media docena.${fritas}`, pesos: e.media },
    ];
  }),
  Promos: [
    { nombre: 'Promo lomos', desc: '2 lomos de ternera con papas.', pesos: 31500 },
    { nombre: 'Promo de lomos de pollo', desc: '2 lomos de pollo con papas.', pesos: 28500 },
    { nombre: 'Promo de lomos mixta', desc: '1 lomo de pollo + 1 lomo de ternera con papas.', pesos: 29000 },
    { nombre: 'Promo de hamburguesas', desc: '2 hamburguesas con papas.', pesos: 21500 },
    { nombre: 'Promo 2 muzzarelas', desc: '2 pizzas muzzarela.', pesos: 18900 },
    { nombre: 'Promo muzza + especial j', desc: '1 pizza muzzarela + 1 especial de jamón.', pesos: 20900 },
    { nombre: 'Promo 3 pizzas', desc: '1 calabresa + 1 muzzarela huevo + 1 especial de jamón.', pesos: 34500 },
    { nombre: 'Promo 2 docenas de empanadas', desc: '2 docenas de empanadas a elección.', pesos: 31500 },
    { nombre: 'Promo docena combinada', desc: 'Una docena: 6 empanadas comunes y 6 fritas.', pesos: 16500 },
    { nombre: 'Promo muzza + docena de empanadas', desc: '1 pizza muzzarela + 1 docena de empanadas a elección.', pesos: 25000 },
  ],
};

async function seedCatalogo() {
  const [hayRubro] = await db.select({ id: rubros.id }).from(rubros).limit(1);
  if (hayRubro) {
    console.log('Ya hay rubros cargados: no se re-siembra el catálogo.');
    return;
  }

  const nombresRubros = Object.keys(CATALOGO);
  const rubrosCreados = await db
    .insert(rubros)
    .values(nombresRubros.map((nombre, i) => ({ nombre, posicion: i })))
    .returning({ id: rubros.id, nombre: rubros.nombre });

  const idDeRubro = new Map(rubrosCreados.map((r) => [r.nombre, r.id]));

  const filas = nombresRubros.flatMap((rubro) => {
    const rubroId = idDeRubro.get(rubro);
    if (rubroId === undefined) {
      throw new Error(`No se creó el rubro ${rubro}`);
    }
    return CATALOGO[rubro].map((item, i) => ({
      nombre: item.nombre,
      descripcion: item.desc,
      rubroId,
      posicion: i,
      precioCentavos: centavos(item.pesos),
    }));
  });

  await db.insert(productos).values(filas);
  console.log(
    `Catálogo sembrado: ${rubrosCreados.length} rubros y ${filas.length} productos.`,
  );
}

// Extras globales (schema `adicionales`, VO-27): se tildan sobre cualquier ítem.
const ADICIONALES: { nombre: string; pesos: number }[] = [
  { nombre: 'Bife de ternera doble', pesos: 3500 },
  { nombre: 'Mayonesa casera', pesos: 1500 },
  { nombre: 'Chedar extra', pesos: 2000 },
  { nombre: 'Queso extra', pesos: 2900 },
];

async function seedAdicionales() {
  const [hay] = await db.select({ id: adicionales.id }).from(adicionales).limit(1);
  if (hay) {
    console.log('Ya hay adicionales cargados: no se re-siembran.');
    return;
  }
  await db
    .insert(adicionales)
    .values(ADICIONALES.map((a) => ({ nombre: a.nombre, precioCentavos: centavos(a.pesos) })));
  console.log(`Adicionales sembrados: ${ADICIONALES.length}.`);
}

async function main() {
  await seedAdmin();
  await seedCatalogo();
  await seedAdicionales();
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
