import { Module } from '@nestjs/common';
import { ContactMethodsController } from './contact-methods.controller';
import { ContactMethodsService } from './contact-methods.service';

@Module({
  controllers: [ContactMethodsController],
  providers: [ContactMethodsService],
  exports: [ContactMethodsService],
})
export class ContactMethodsModule {}
