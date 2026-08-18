import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { SettingsService } from './settings.service';

@Controller('settings')
export class SettingsController {
  constructor(private readonly service: SettingsService) {}

  @Get()
  find() {
    return this.service.getPublic();
  }

  @Patch()
  @UseGuards(AdminGuard)
  update(@Body() dto: UpdateSettingsDto) {
    return this.service.update(dto);
  }
}
