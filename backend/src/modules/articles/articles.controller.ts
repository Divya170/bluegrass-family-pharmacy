import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { ArticlesService } from './articles.service';
import { ChangeArticleStatusDto, CreateArticleDto, UpdateArticleDto } from './dto/article.dto';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly service: ArticlesService) {}

  @Get()
  findPublic() {
    return this.service.findPublic();
  }

  @Get('published')
  findPublished() {
    return this.service.findPublished();
  }

  @Get('all')
  @UseGuards(AdminGuard)
  findAll() {
    return this.service.findAll();
  }

  @Post()
  @UseGuards(AdminGuard)
  create(@Body() dto: CreateArticleDto) {
    return this.service.create(dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateArticleDto) {
    return this.service.update(id, dto);
  }

  @Patch(':id/status')
  @UseGuards(AdminGuard)
  changeStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: ChangeArticleStatusDto) {
    return this.service.changeStatus(id, dto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
