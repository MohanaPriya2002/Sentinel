
import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';

import { IncidentsService } from './incidents.service';

@ApiTags('Incidents')
@Controller('incidents')
export class IncidentsController {
  constructor(
    private readonly incidentsService:
      IncidentsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Retrieve incident history',
  })
  findAll() {
    return this.incidentsService.findAll();
  }

  @Get('active')
  @ApiOperation({
    summary: 'Retrieve active incidents',
  })
  findActive() {
    return this.incidentsService.findActive();
  }

  @Get('summary')
  @ApiOperation({
    summary: 'Retrieve incident reliability metrics',
  })
  getSummary() {
    return this.incidentsService.getSummary();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Retrieve incident details',
  })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.incidentsService.findOne(id);
  }
}
