import { Car } from '../cars/car.entity';
import { Booking } from '../bookings/booking.entity';
import { Payment } from '../payments/payment.entity';
import { Admin } from '../auth/admin.entity';
import { CarPhoto } from '../car-photos/car-photo.entity';
import { Brand } from '../brands/brand.entity';
import { Model as CarModel } from '../brands/model.entity';

export const ENTITIES = [Car, Booking, Payment, Admin, CarPhoto, Brand, CarModel];

type EnvLike = Record<string, string | undefined>;

export interface DatabaseConnection {
  type: 'postgres' | 'mysql';
  host: string | undefined;
  port: number;
  username: string | undefined;
  password: string | undefined;
  database: string | undefined;
  ssl?: false | { rejectUnauthorized: boolean };
  extra?: Record<string, number>;
}

/**
 * Construit les paramètres de connexion TypeORM.
 *
 * - `DATABASE_URL` (PostgreSQL, ex. Neon) est prioritaire. Le paramètre
 *   `sslmode` de l'URL est ignoré au profit d'un réglage SSL explicite :
 *   activé pour tout hôte distant, désactivé pour localhost.
 * - Sinon, les variables DB_* historiques sont utilisées (MySQL par défaut,
 *   ou PostgreSQL si DB_TYPE=postgres).
 */
export function getDatabaseConnection(env: EnvLike): DatabaseConnection {
  const databaseUrl = env.DATABASE_URL?.trim();
  if (databaseUrl) {
    let parsed: URL;
    try {
      parsed = new URL(databaseUrl);
    } catch {
      throw new Error('DATABASE_URL invalide');
    }
    const isLocal = ['localhost', '127.0.0.1', '::1'].includes(parsed.hostname);
    return {
      type: 'postgres',
      host: parsed.hostname,
      port: Number(parsed.port || 5432),
      username: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: decodeURIComponent(parsed.pathname.replace(/^\//, '')),
      ssl: isLocal ? false : { rejectUnauthorized: false },
      extra: { max: 5 },
    };
  }

  const isPostgres = String(env.DB_TYPE || 'mysql').toLowerCase() === 'postgres';
  const connection: DatabaseConnection = {
    type: isPostgres ? 'postgres' : 'mysql',
    host: env.DB_HOST,
    port: Number(env.DB_PORT || (isPostgres ? 5432 : 3306)),
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
  };
  if (isPostgres && env.DB_SSL === 'true') {
    connection.ssl = { rejectUnauthorized: false };
  }
  return connection;
}
