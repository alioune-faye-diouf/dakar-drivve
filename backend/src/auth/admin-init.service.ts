import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AdminInitService implements OnModuleInit {
  private readonly logger = new Logger(AdminInitService.name);

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    const email = this.configService.get<string>('ADMIN_EMAIL');
    const password = this.configService.get<string>('ADMIN_PASSWORD');

    if (!email || !password) {
      this.logger.warn(
        'ADMIN_EMAIL ou ADMIN_PASSWORD non défini — aucun admin créé automatiquement.',
      );
      return;
    }

    // Compatible MySQL et PostgreSQL : ne jamais recréer un compte existant
    // (le compte migré conserve son empreinte bcrypt et son mot de passe).
    try {
      const existing = await this.authService.findByEmail(email);
      if (existing) {
        this.logger.log('Administrateur existant conservé (aucune modification).');
        return;
      }
    } catch (error) {
      this.logger.error(
        `Vérification de l'administrateur impossible : ${this.describeError(error)}`,
      );
      return;
    }

    if (password.length < 12) {
      this.logger.error(
        'ADMIN_PASSWORD doit contenir au moins 12 caractères. Admin non créé.',
      );
      return;
    }

    try {
      await this.authService.createAdmin(email, password);
      this.logger.log('Administrateur initial créé.');
    } catch (error) {
      const code = this.errorCode(error);
      if (
        code === 'ER_DUP_ENTRY' ||
        code === '23505' ||
        this.describeError(error).toLowerCase().includes('duplicate')
      ) {
        this.logger.log('Administrateur existant conservé (aucune modification).');
      } else {
        this.logger.error(
          `Erreur création admin : ${this.describeError(error)}`,
        );
      }
    }
  }

  private errorCode(error: unknown): string | undefined {
    const err = error as { code?: string; driverError?: { code?: string } };
    return err?.driverError?.code || err?.code;
  }

  private describeError(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
