import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { ContactMethodsService } from './contact-methods.service';
import { CreateContactMethodDto, UpdateContactMethodDto } from './dto/contact-method.dto';

@Controller('contact-methods')
export class ContactMethodsController {
  constructor(private readonly service: ContactMethodsService) {}

  @Get()
  findPublic() {
    return this.service.findPublic();
  }

  @Get('all')
  @UseGuards(AdminGuard)
  findAll() {
    return this.service.findAll();
  }

  @Post()
  @UseGuards(AdminGuard)
  create(@Body() dto: CreateContactMethodDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateContactMethodDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
