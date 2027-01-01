import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { getEnv } from '@ops/config';
import { AppModule } from './app.module.js';

const env = getEnv();
const app = await NestFactory.create<NestExpressApplication>(AppModule);
// The web apps forward calls from the same machine. Believe only them about the
// visitor's address, which the login limit uses.
app.set('trust proxy', 'loopback');
app.setGlobalPrefix('api');
app.enableCors({ origin: env.WEB_ORIGINS, credentials: true });
app.enableShutdownHooks();

const config = new DocumentBuilder().setTitle('Ops Platform API').build();
SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));

await app.listen(env.API_PORT);
