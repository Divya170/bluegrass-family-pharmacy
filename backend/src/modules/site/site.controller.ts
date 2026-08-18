import { Controller, Get } from '@nestjs/common';
import { SiteService } from './site.service';

@Controller('site')
export class SiteController {
  constructor(private readonly service: SiteService) {}

  @Get('bootstrap')
  bootstrap() {
    return this.service.bootstrap();
  }
}
