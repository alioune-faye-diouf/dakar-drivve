import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  const isProd = process.env.NODE_ENV === 'production';

  // Derrière un proxy (Vercel, Nginx...), faire confiance à un seul proxy
  // permet de conserver l'IP réelle du client pour le rate limiting.
  if (process.env.TRUST_PROXY === 'true') {
    app.getHttpAdapter().getInstance().set('trust proxy', 1);
  }

  // En-têtes de sécurité HTTP. Le backend ne sert que l'API et les fichiers
  // statiques (photos) : la CSP est définie côté hébergement frontend.
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      crossOriginEmbedderPolicy: false,
    }),
  );

  // CORS : en production, utiliser une liste d'origines autorisées (ALLOWED_ORIGINS ou FRONTEND_URL).
  // En développement, autoriser toutes les origines pour faciliter les tests.
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : process.env.FRONTEND_URL
      ? [process.env.FRONTEND_URL]
      : [];

  if (isProd && allowedOrigins.length === 0) {
    logger.warn(
      'CORS production : aucune origine autorisée (ALLOWED_ORIGINS / FRONTEND_URL). Les requêtes cross-origin seront refusées.',
    );
  }

  app.enableCors({
    origin: isProd ? (allowedOrigins.length > 0 ? allowedOrigins : false) : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      validationError: { target: false, value: false },
    }),
  );

  app.enableShutdownHooks();

  // HOST configurable : 127.0.0.1 par défaut en local, 0.0.0.0 en production
  // (Render, conteneur) pour accepter le trafic du proxy de la plateforme.
  const host = process.env.HOST || (isProd ? '0.0.0.0' : '127.0.0.1');
  const port = Number(process.env.PORT) || 3000;
  await app.listen(port, host);
  logger.log(`Dakar Drive backend is running on: http://${host}:${port}`);
}
void bootstrap();
