import { APP_GUARD, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import IORedis from 'ioredis';
import * as session from 'express-session';
import RedisStore from 'connect-redis';
import { Request } from 'express';
import { v4 as uuidv4 } from 'uuid';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const redis = new IORedis(config.getOrThrow<string>('REDIS_URI'));

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
    }),
  );

  app.enableCors({
    origin: config.getOrThrow<string>('ALLOWED_ORIGIN'),
    credentials: true,
    exposedHeaders: ['set-cookie'],
  });

  app.use(
    session({
      secret: '1234',
      name: 'session',
      resave: true,
      saveUninitialized: false,
      cookie: {
        domain: 'localhost',
        maxAge: 860000,
        priority: 'high',
        secure: false,
        sameSite: 'lax',
        httpOnly: true,
      },
      store: new RedisStore({
        client: redis,
        prefix: 'session:',
      }),
      proxy: true,
      genid(req: Request): string {
        return uuidv4();
      },
    }),
  );
  await app.listen(config.getOrThrow<string>('APPLICATION_PORT'));
}

bootstrap();
