
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';

import { HealthChecksService } from './health-checks.service';
import { CreateHealthCheckDto } from './dto/create-health-check.dto';

@ApiTags('Health Checks')
@Controller('monitors/:monitorId/checks')
export class HealthChecksController {
  constructor(
    private readonly healthChecksService:
      HealthChecksService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Record a monitoring result',
  })
  record(
    @Param('monitorId', ParseUUIDPipe) monitorId: string,
    @Body() dto: CreateHealthCheckDto,
  ) {
    return this.healthChecksService.record(monitorId, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Retrieve recent monitoring history',
  })
  findAll(
    @Param('monitorId', ParseUUIDPipe) monitorId: string,
  ) {
    return this.healthChecksService.findByMonitor(monitorId);
  }
}
