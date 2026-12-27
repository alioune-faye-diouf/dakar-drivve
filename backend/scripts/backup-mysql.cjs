#!/usr/bin/env node
/**
 * Sauvegarde cohérente de la base MySQL locale vers un dossier EXTERNE au
 * dépôt : %LOCALAPPDATA%\DakarDriveBackups\phase6-<horodatage>\mysql-backup.json
 *
 * Le fichier contient des données de la base (dont les comptes admin) :
 * ne jamais le copier dans le dépôt. Les identifiants de connexion sont lus
 * à l'exécution depuis backend/.env et ne sont jamais affichés.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const backendDir = path.resolve(__dirname, '..');
require(path.join(backendDir, 'node_modules', 'dotenv')).config({ path: path.join(backendDir, '.env'), quiet: true });
const mysql = require(path.join(backendDir, 'node_modules', 'mysql2', 'promise'));

const TABLES = ['brands', 'models', 'cars', 'car_photos', 'admins', 'bookings', 'payments'];

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  const dump = { createdAt: new Date().toISOString(), source: 'mysql-dev', tables: {} };
  await conn.query('SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ');
  await conn.query('START TRANSACTION WITH CONSISTENT SNAPSHOT');
  for (const table of TABLES) {
    const [rows] = await conn.query(`SELECT * FROM \`${table}\``);
    dump.tables[table] = rows;
  }
  await conn.query('COMMIT');

  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 15);
  const backupDir = path.join(os.homedir(), 'AppData', 'Local', 'DakarDriveBackups', `phase6-${stamp}`);
  fs.mkdirSync(backupDir, { recursive: true });
  const file = path.join(backupDir, 'mysql-backup.json');
  fs.writeFileSync(file, JSON.stringify(dump, null, 2), { encoding: 'utf8', mode: 0o600 });

  const counts = {};
  for (const table of TABLES) counts[table] = dump.tables[table].length;
  console.log('BACKUP_OK', backupDir);
  console.log('COUNTS', JSON.stringify(counts));
  await conn.end();
})().catch((err) => {
  console.error('BACKUP_FAILED', err.code || err.message);
  process.exit(1);
});
