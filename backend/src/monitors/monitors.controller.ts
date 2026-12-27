
import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';

import { MonitorsService } from './monitors.service';
import { CreateMonitorDto } from './dto/create-monitor.dto';

@ApiTags('Monitors')
@Controller('monitors')
export class MonitorsController {
  constructor(
    private readonly monitorsService: MonitorsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new monitor' })
  create(@Body() dto: CreateMonitorDto) {
    return this.monitorsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all monitors' })
  findAll() {
    return this.monitorsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a monitor by ID' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.monitorsService.findOne(id);
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Pause or resume a monitor' })
  toggle(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.monitorsService.toggle(id);
  }
}
