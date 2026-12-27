#!/usr/bin/env node
/**
 * Initialise une base PostgreSQL de démonstration DAKAR DRIVE (Neon) :
 *   1. applique les migrations TypeORM (schéma initial) ;
 *   2. copie la flotte et les comptes administrateur depuis la base MySQL
 *      locale (brands, models, cars, car_photos, admins) en conservant les ID
 *      et les empreintes bcrypt.
 *
 * Aucune réservation ni aucun paiement n'est transféré (démonstration).
 *
 * Utilisation :
 *   npm run build
 *   node scripts/setup-postgres-demo.cjs
 * La chaîne de connexion est demandée avec une saisie masquée, ou lue dans
 * la variable d'environnement DATABASE_URL. Elle n'est jamais affichée ni
 * enregistrée dans le dépôt.
 */
const path = require('path');
const backendDir = path.resolve(__dirname, '..');
const dotenv = require(path.join(backendDir, 'node_modules', 'dotenv'));
dotenv.config({ path: path.join(backendDir, '.env'), quiet: true });
const mysql = require(path.join(backendDir, 'node_modules', 'mysql2', 'promise'));
const readline = require('readline');

const TABLES = ['brands', 'models', 'cars', 'car_photos', 'admins'];
const BOOLEAN_COLUMNS = new Set(['available', 'is_primary']);

function askHidden(question) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) {
      reject(new Error('Aucun terminal interactif : définissez DATABASE_URL.'));
      return;
    }
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let muted = false;
    const originalWrite = rl._writeToOutput ? rl._writeToOutput.bind(rl) : null;
    rl._writeToOutput = function (text) {
      if (muted) return;
      if (originalWrite) originalWrite(text);
    };
    process.stdout.write(question);
    muted = true;
    rl.question('', (answer) => {
      muted = false;
      rl.close();
      process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

function normalizeValue(column, value) {
  if (value === null || value === undefined) return value;
  if (BOOLEAN_COLUMNS.has(column)) return Boolean(Number(value));
  if (column === 'features') {
    if (typeof value === 'string') return value;
    return JSON.stringify(value);
  }
  if (value instanceof Date) return value.toISOString();
  return value;
}

async function main() {
  let url = (process.env.DATABASE_URL || '').trim();
  if (!url) {
    url = await askHidden('Collez la chaîne de connexion PostgreSQL (Neon), puis Entrée : ');
  }
  if (!url) throw new Error('Chaîne de connexion PostgreSQL manquante.');
  if (!/^postgres(ql)?:\/\//i.test(url)) {
    throw new Error('La chaîne de connexion doit commencer par postgresql:// ou postgres://.');
  }

  // Doit être défini avant le chargement de la source de données compilée.
  process.env.DATABASE_URL = url;
  const dataSource = require(path.join(backendDir, 'dist', 'src', 'database', 'data-source.js')).default;

  await dataSource.initialize();
  console.log('PostgreSQL : connexion OK.');

  const executed = await dataSource.runMigrations({ transaction: 'each' });
  console.log(`Migrations appliquées : ${executed.length}.`);

  // Lecture de la source MySQL locale (identifiants lus dans backend/.env).
  const source = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  const data = {};
  try {
    for (const table of TABLES) {
      const [rows] = await source.query(`SELECT * FROM \`${table}\` ORDER BY id ASC`);
      data[table] = rows;
    }
  } finally {
    await source.end();
  }

  // Refuser d'écraser des données existantes.
  for (const table of TABLES) {
    const rows = await dataSource.query(`SELECT COUNT(*)::int AS count FROM "${table}"`);
    const count = Number(rows[0].count);
    if (count > 0) {
      throw new Error(`Table « ${table} » non vide (${count} lignes) : import annulé.`);
    }
  }

  const runner = dataSource.createQueryRunner();
  await runner.connect();
  await runner.startTransaction();
  try {
    for (const table of TABLES) {
      for (const row of data[table]) {
        const columns = Object.keys(row).filter((key) => key !== 'created_at');
        const values = columns.map((key) => normalizeValue(key, row[key]));
        const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ');
        const columnList = columns.map((key) => `"${key}"`).join(', ');
        await runner.query(
          `INSERT INTO "${table}" (${columnList}) VALUES (${placeholders})`,
          values,
        );
      }
      await runner.query(
        `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'), ` +
          `COALESCE((SELECT MAX(id) FROM "${table}"), 1), ` +
          `(SELECT MAX(id) IS NOT NULL FROM "${table}"))`,
      );
    }

    const integrityChecks = [
      ['models sans marque', 'SELECT COUNT(*)::int AS c FROM "models" m LEFT JOIN "brands" b ON b.id = m.brand_id WHERE b.id IS NULL'],
      ['cars sans marque', 'SELECT COUNT(*)::int AS c FROM "cars" c LEFT JOIN "brands" b ON b.id = c.brand_id WHERE c.brand_id IS NOT NULL AND b.id IS NULL'],
      ['cars sans modèle', 'SELECT COUNT(*)::int AS c FROM "cars" c LEFT JOIN "models" m ON m.id = c.model_id WHERE c.model_id IS NOT NULL AND m.id IS NULL'],
      ['photos sans véhicule', 'SELECT COUNT(*)::int AS c FROM "car_photos" p LEFT JOIN "cars" c ON c.id = p.car_id WHERE c.id IS NULL'],
    ];
    for (const [label, sql] of integrityChecks) {
      const rows = await runner.query(sql);
      if (Number(rows[0].c) > 0) {
        throw new Error(`Contrôle d'intégrité échoué : ${label} (${rows[0].c}).`);
      }
    }
    await runner.commitTransaction();
  } catch (error) {
    await runner.rollbackTransaction();
    throw error;
  } finally {
    await runner.release();
  }

  const counts = {};
  for (const table of TABLES) {
    const rows = await dataSource.query(`SELECT COUNT(*)::int AS count FROM "${table}"`);
    counts[table] = Number(rows[0].count);
  }
  const adminRows = await dataSource.query('SELECT password FROM "admins"');
  const validHashes = adminRows.filter((row) => /^\$2[aby]\$\d\d\$/.test(String(row.password))).length;
  console.log('IMPORT_OK', JSON.stringify(counts));
  console.log(`Comptes administrateur : ${adminRows.length} (empreintes bcrypt valides : ${validHashes}).`);

  const bookingCounts = await dataSource.query(
    'SELECT (SELECT COUNT(*)::int FROM "bookings") AS bookings, (SELECT COUNT(*)::int FROM "payments") AS payments',
  );
  console.log('DEMO_TRANSACTIONS', JSON.stringify(bookingCounts[0]));

  await dataSource.destroy();
}

main().catch((error) => {
  console.error('SETUP_FAILED', error.message);
  process.exit(1);
});
