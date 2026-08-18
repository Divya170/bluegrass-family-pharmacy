import { Module } from '@nestjs/common';
import { ContactMethodsModule } from '../contact-methods/contact-methods.module';
import { RefillRequestsController } from './refill-requests.controller';
import { RefillRequestsService } from './refill-requests.service';

@Module({
  imports: [ContactMethodsModule],
  controllers: [RefillRequestsController],
  providers: [RefillRequestsService],
  exports: [RefillRequestsService],
})
export class RefillRequestsModule {}
