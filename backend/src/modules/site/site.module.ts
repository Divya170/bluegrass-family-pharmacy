import { Module } from '@nestjs/common';
import { HoursModule } from '../hours/hours.module';
import { SettingsModule } from '../settings/settings.module';
import { SiteController } from './site.controller';
import { SiteService } from './site.service';

@Module({
  imports: [SettingsModule, HoursModule],
  controllers: [SiteController],
  providers: [SiteService],
})
export class SiteModule {}
