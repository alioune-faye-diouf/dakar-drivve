import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Schéma initial DAKAR DRIVE — compatible MySQL 8 (développement local)
 * et PostgreSQL 15+ (Neon / démonstration portfolio).
 *
 * Le SQL PostgreSQL reprend exactement le schéma attendu par les entités
 * TypeORM (types enum nommés, contraintes et index identiques).
 */
export class InitialSchema1798337101107 implements MigrationInterface {
    name = 'InitialSchema1798337101107'

    public async up(queryRunner: QueryRunner): Promise<void> {
        if (queryRunner.connection.options.type === 'postgres') {
            await queryRunner.query(`CREATE TABLE "car_photos" ("id" SERIAL NOT NULL, "car_id" integer NOT NULL, "file_path" character varying NOT NULL, "is_primary" boolean NOT NULL DEFAULT false, "display_order" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d7f7ecfcda4b3ac8ac2cfce1f74" PRIMARY KEY ("id"))`);
            await queryRunner.query(`CREATE TABLE "models" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "brand_id" integer NOT NULL, "category" character varying, "year_start" integer, "year_end" integer, "default_fuel_type" character varying, "default_transmission" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_ef9ed7160ea69013636466bf2d5" PRIMARY KEY ("id"))`);
            await queryRunner.query(`CREATE TABLE "brands" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "country" character varying, "logo_url" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_96db6bbbaa6f23cad26871339b6" UNIQUE ("name"), CONSTRAINT "PK_b0c437120b624da1034a81fc561" PRIMARY KEY ("id"))`);
            await queryRunner.query(`CREATE TABLE "cars" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "brand" character varying NOT NULL, "brand_id" integer, "model" character varying NOT NULL, "model_id" integer, "year" integer NOT NULL, "description" text NOT NULL, "transmission" character varying NOT NULL, "fuel_type" character varying NOT NULL DEFAULT 'Essence', "horsepower" integer NOT NULL, "seats" integer NOT NULL DEFAULT '5', "price_per_day" numeric(10,2) NOT NULL, "available" boolean NOT NULL DEFAULT true, "image_url" character varying, "features" json, CONSTRAINT "PK_fc218aa84e79b477d55322271b6" PRIMARY KEY ("id"))`);
            await queryRunner.query(`CREATE TYPE "public"."bookings_status_enum" AS ENUM('pending', 'confirmed', 'cancelled', 'completed')`);
            await queryRunner.query(`CREATE TABLE "bookings" ("id" SERIAL NOT NULL, "car_id" integer NOT NULL, "customer_name" character varying NOT NULL, "customer_email" character varying NOT NULL, "customer_phone" character varying NOT NULL, "start_date" date NOT NULL, "end_date" date NOT NULL, "total_amount" numeric(10,2) NOT NULL, "status" "public"."bookings_status_enum" NOT NULL DEFAULT 'pending', "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_bee6805982cc1e248e94ce94957" PRIMARY KEY ("id"))`);
            await queryRunner.query(`CREATE TYPE "public"."payments_payment_method_enum" AS ENUM('wave', 'orange_money')`);
            await queryRunner.query(`CREATE TYPE "public"."payments_status_enum" AS ENUM('pending', 'processing', 'success', 'failed', 'cancelled')`);
            await queryRunner.query(`CREATE TABLE "payments" ("id" SERIAL NOT NULL, "bookingId" integer NOT NULL, "payment_method" "public"."payments_payment_method_enum" NOT NULL, "amount" numeric(10,2) NOT NULL, "currency" character varying NOT NULL DEFAULT 'XOF', "customer_phone" character varying NOT NULL, "paytech_token" character varying, "status" "public"."payments_status_enum" NOT NULL DEFAULT 'pending', "transaction_id" character varying, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_197ab7af18c93fbb0c9b28b4a59" PRIMARY KEY ("id"))`);
            await queryRunner.query(`CREATE TABLE "admins" ("id" SERIAL NOT NULL, "email" character varying NOT NULL, "password" character varying NOT NULL, CONSTRAINT "UQ_051db7d37d478a69a7432df1479" UNIQUE ("email"), CONSTRAINT "PK_e3b38270c97a854c48d2e80874e" PRIMARY KEY ("id"))`);
            await queryRunner.query(`ALTER TABLE "car_photos" ADD CONSTRAINT "FK_31c1aa8f4f15bc8bcb76a15c1b1" FOREIGN KEY ("car_id") REFERENCES "cars"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
            await queryRunner.query(`ALTER TABLE "models" ADD CONSTRAINT "FK_f2b1673c6665816ff753e81d1a0" FOREIGN KEY ("brand_id") REFERENCES "brands"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
            await queryRunner.query(`ALTER TABLE "cars" ADD CONSTRAINT "FK_68ce82c97c062f06685a52b3d60" FOREIGN KEY ("brand_id") REFERENCES "brands"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
            await queryRunner.query(`ALTER TABLE "cars" ADD CONSTRAINT "FK_e2c56ee6f05695da6b1abcb01c1" FOREIGN KEY ("model_id") REFERENCES "models"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
            await queryRunner.query(`ALTER TABLE "bookings" ADD CONSTRAINT "FK_a37a9ce499a633119bb1c71010b" FOREIGN KEY ("car_id") REFERENCES "cars"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
            await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_1ead3dc5d71db0ea822706e389d" FOREIGN KEY ("bookingId") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
            return;
        }

        await queryRunner.query(`CREATE TABLE \`car_photos\` (\`id\` int NOT NULL AUTO_INCREMENT, \`car_id\` int NOT NULL, \`file_path\` varchar(255) NOT NULL, \`is_primary\` tinyint NOT NULL DEFAULT 0, \`display_order\` int NOT NULL DEFAULT '0', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`models\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`brand_id\` int NOT NULL, \`category\` varchar(255) NULL, \`year_start\` int NULL, \`year_end\` int NULL, \`default_fuel_type\` varchar(255) NULL, \`default_transmission\` varchar(255) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`brands\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`country\` varchar(255) NULL, \`logo_url\` varchar(255) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_96db6bbbaa6f23cad26871339b\` (\`name\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`cars\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`brand\` varchar(255) NOT NULL, \`brand_id\` int NULL, \`model\` varchar(255) NOT NULL, \`model_id\` int NULL, \`year\` int NOT NULL, \`description\` text NOT NULL, \`transmission\` varchar(255) NOT NULL, \`fuel_type\` varchar(255) NOT NULL DEFAULT 'Essence', \`horsepower\` int NOT NULL, \`seats\` int NOT NULL DEFAULT '5', \`price_per_day\` decimal(10,2) NOT NULL, \`available\` tinyint NOT NULL DEFAULT 1, \`image_url\` varchar(255) NULL, \`features\` json NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`bookings\` (\`id\` int NOT NULL AUTO_INCREMENT, \`car_id\` int NOT NULL, \`customer_name\` varchar(255) NOT NULL, \`customer_email\` varchar(255) NOT NULL, \`customer_phone\` varchar(255) NOT NULL, \`start_date\` date NOT NULL, \`end_date\` date NOT NULL, \`total_amount\` decimal(10,2) NOT NULL, \`status\` enum ('pending', 'confirmed', 'cancelled', 'completed') NOT NULL DEFAULT 'pending', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`payments\` (\`id\` int NOT NULL AUTO_INCREMENT, \`bookingId\` int NOT NULL, \`payment_method\` enum ('wave', 'orange_money') NOT NULL, \`amount\` decimal(10,2) NOT NULL, \`currency\` varchar(255) NOT NULL DEFAULT 'XOF', \`customer_phone\` varchar(255) NOT NULL, \`paytech_token\` varchar(255) NULL, \`status\` enum ('pending', 'processing', 'success', 'failed', 'cancelled') NOT NULL DEFAULT 'pending', \`transaction_id\` varchar(255) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`admins\` (\`id\` int NOT NULL AUTO_INCREMENT, \`email\` varchar(255) NOT NULL, \`password\` varchar(255) NOT NULL, UNIQUE INDEX \`IDX_051db7d37d478a69a7432df147\` (\`email\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`car_photos\` ADD CONSTRAINT \`FK_31c1aa8f4f15bc8bcb76a15c1b1\` FOREIGN KEY (\`car_id\`) REFERENCES \`cars\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`models\` ADD CONSTRAINT \`FK_f2b1673c6665816ff753e81d1a0\` FOREIGN KEY (\`brand_id\`) REFERENCES \`brands\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`cars\` ADD CONSTRAINT \`FK_68ce82c97c062f06685a52b3d60\` FOREIGN KEY (\`brand_id\`) REFERENCES \`brands\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`cars\` ADD CONSTRAINT \`FK_e2c56ee6f05695da6b1abcb01c1\` FOREIGN KEY (\`model_id\`) REFERENCES \`models\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`bookings\` ADD CONSTRAINT \`FK_a37a9ce499a633119bb1c71010b\` FOREIGN KEY (\`car_id\`) REFERENCES \`cars\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`payments\` ADD CONSTRAINT \`FK_1ead3dc5d71db0ea822706e389d\` FOREIGN KEY (\`bookingId\`) REFERENCES \`bookings\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        if (queryRunner.connection.options.type === 'postgres') {
            await queryRunner.query(`DROP TABLE "payments"`);
            await queryRunner.query(`DROP TABLE "bookings"`);
            await queryRunner.query(`DROP TABLE "car_photos"`);
            await queryRunner.query(`DROP TABLE "cars"`);
            await queryRunner.query(`DROP TABLE "models"`);
            await queryRunner.query(`DROP TABLE "brands"`);
            await queryRunner.query(`DROP TABLE "admins"`);
            await queryRunner.query(`DROP TYPE "public"."payments_status_enum"`);
            await queryRunner.query(`DROP TYPE "public"."payments_payment_method_enum"`);
            await queryRunner.query(`DROP TYPE "public"."bookings_status_enum"`);
            return;
        }

        await queryRunner.query(`ALTER TABLE \`payments\` DROP FOREIGN KEY \`FK_1ead3dc5d71db0ea822706e389d\``);
        await queryRunner.query(`ALTER TABLE \`bookings\` DROP FOREIGN KEY \`FK_a37a9ce499a633119bb1c71010b\``);
        await queryRunner.query(`ALTER TABLE \`cars\` DROP FOREIGN KEY \`FK_e2c56ee6f05695da6b1abcb01c1\``);
        await queryRunner.query(`ALTER TABLE \`cars\` DROP FOREIGN KEY \`FK_68ce82c97c062f06685a52b3d60\``);
        await queryRunner.query(`ALTER TABLE \`models\` DROP FOREIGN KEY \`FK_f2b1673c6665816ff753e81d1a0\``);
        await queryRunner.query(`ALTER TABLE \`car_photos\` DROP FOREIGN KEY \`FK_31c1aa8f4f15bc8bcb76a15c1b1\``);
        await queryRunner.query(`DROP INDEX \`IDX_051db7d37d478a69a7432df147\` ON \`admins\``);
        await queryRunner.query(`DROP TABLE \`admins\``);
        await queryRunner.query(`DROP TABLE \`payments\``);
        await queryRunner.query(`DROP TABLE \`bookings\``);
        await queryRunner.query(`DROP TABLE \`cars\``);
        await queryRunner.query(`DROP INDEX \`IDX_96db6bbbaa6f23cad26871339b\` ON \`brands\``);
        await queryRunner.query(`DROP TABLE \`brands\``);
        await queryRunner.query(`DROP TABLE \`models\``);
        await queryRunner.query(`DROP TABLE \`car_photos\``);
    }

}
