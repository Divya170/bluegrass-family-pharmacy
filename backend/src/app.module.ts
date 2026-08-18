import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { DatabaseModule } from './database/database.module';
import { ArticlesModule } from './modules/articles/articles.module';
import { AuthModule } from './modules/auth/auth.module';
import { ContactMethodsModule } from './modules/contact-methods/contact-methods.module';
import { FaqsModule } from './modules/faqs/faqs.module';
import { HoursModule } from './modules/hours/hours.module';
import { RefillRequestsModule } from './modules/refill-requests/refill-requests.module';
import { ResourcesModule } from './modules/resources/resources.module';
import { ServicesModule } from './modules/services/services.module';
import { SettingsModule } from './modules/settings/settings.module';
import { SiteModule } from './modules/site/site.module';
import { StatsModule } from './modules/stats/stats.module';
import { TeamModule } from './modules/team/team.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '.env.local'] }),
    DatabaseModule,
    AuthModule,
    SettingsModule,
    HoursModule,
    SiteModule,
    ServicesModule,
    FaqsModule,
    ResourcesModule,
    ArticlesModule,
    TeamModule,
    ContactMethodsModule,
    RefillRequestsModule,
    StatsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
