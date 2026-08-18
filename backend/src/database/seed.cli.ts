import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../app.module';
import { SeedService } from './seed.service';

/** Standalone seeding: `npm run seed` from the backend directory. */
async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['log', 'error'] });
  await app.get(SeedService).run();
  new Logger('Seed').log('Seeding complete');
  await app.close();
}

run();
