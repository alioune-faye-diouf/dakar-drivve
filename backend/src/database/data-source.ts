import 'dotenv/config';
import { DataSource } from 'typeorm';
import { ENTITIES, getDatabaseConnection } from './database.config';

/**
 * Source de données TypeORM pour la CLI de migrations.
 *
 * Le fichier `.env` est lu à l'exécution depuis le dossier `backend/`.
 * Les variables d'environnement déjà définies ont priorité (utile pour
 * tester les migrations sur une base isolée).
 *
 * - MySQL local : DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME.
 * - PostgreSQL (Neon, Render, test) : DATABASE_URL, ou DB_TYPE=postgres + DB_*.
 *
 * Commandes :
 *   npm run migration:run
 *   npm run migration:revert
 */
export default new DataSource({
  ...getDatabaseConnection(process.env),
  entities: ENTITIES,
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: false,
} as any);
