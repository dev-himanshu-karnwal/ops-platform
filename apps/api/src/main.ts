import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { getEnv } from '@ops/config';
import { AppModule } from './app.module.js';

const env = getEnv();
const app = await NestFactory.create(AppModule);
app.setGlobalPrefix('api');
app.enableCors({ origin: env.WEB_ORIGINS, credentials: true });
app.enableShutdownHooks();

const config = new DocumentBuilder().setTitle('Ops Platform API').build();
SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));

await app.listen(env.API_PORT);
