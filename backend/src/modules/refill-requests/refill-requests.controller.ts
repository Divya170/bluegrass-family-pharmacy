import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { REFILL_STATUSES } from '../../entities/refill-request.entity';
import { AdminGuard } from '../auth/admin.guard';
import {
  CreateRefillRequestDto,
  RefillQueryDto,
  UpdateRefillStatusDto,
} from './dto/create-refill-request.dto';
import { RefillRequestsService, STATUS_LABELS } from './refill-requests.service';

@Controller('refill-requests')
export class RefillRequestsController {
  constructor(private readonly service: RefillRequestsService) {}

  /** Public submission from the refill page. */
  @Post()
  create(@Body() dto: CreateRefillRequestDto) {
    return this.service.create(dto);
  }

  @Get('statuses')
  statuses() {
    return REFILL_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }));
  }

  @Get('reference/:reference')
  findByReference(@Param('reference') reference: string) {
    return this.service.findByReference(reference);
  }

  @Get()
  @UseGuards(AdminGuard)
  findAll(@Query() query: RefillQueryDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @UseGuards(AdminGuard)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const request = await this.service.findOne(id);
    return {
      ...request,
      statusLabel: STATUS_LABELS[request.status],
      allowedTransitions: this.service.allowedTransitions(request.status),
    };
  }

  @Patch(':id/status')
  @UseGuards(AdminGuard)
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRefillStatusDto) {
    return this.service.updateStatus(id, dto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
