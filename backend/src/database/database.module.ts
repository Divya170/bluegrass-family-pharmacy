import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join, isAbsolute, dirname } from 'path';
import { mkdirSync } from 'fs';
import { Article } from '../entities/article.entity';
import { ContactMethod } from '../entities/contact-method.entity';
import { Faq } from '../entities/faq.entity';
import { OpeningHour } from '../entities/opening-hour.entity';
import { RefillRequest } from '../entities/refill-request.entity';
import { Resource } from '../entities/resource.entity';
import { Service } from '../entities/service.entity';
import { ServiceDetail } from '../entities/service-detail.entity';
import { SiteSetting } from '../entities/site-setting.entity';
import { TeamMember } from '../entities/team-member.entity';
import { SeedService } from './seed.service';

export const ENTITIES = [
  SiteSetting,
  OpeningHour,
  Service,
  ServiceDetail,
  Faq,
  Resource,
  Article,
  TeamMember,
  ContactMethod,
  RefillRequest,
];

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const configured = config.get<string>('DATABASE_PATH', '../database/app.sqlite');
        const database = isAbsolute(configured)
          ? configured
          : join(process.cwd(), configured);
        mkdirSync(dirname(database), { recursive: true });
        return {
          type: 'better-sqlite3' as const,
          database,
          entities: ENTITIES,
          synchronize: true,
          logging: config.get('NODE_ENV') === 'development' ? ['error', 'warn'] : ['error'],
        };
      },
    }),
    TypeOrmModule.forFeature(ENTITIES),
  ],
  providers: [SeedService],
  exports: [TypeOrmModule, SeedService],
})
export class DatabaseModule {}
