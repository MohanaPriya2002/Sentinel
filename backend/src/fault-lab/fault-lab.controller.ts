
import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiProperty,
} from '@nestjs/swagger';

import { IsEnum } from 'class-validator';

import {
  FaultLabService,
  FaultMode,
} from './fault-lab.service';

class UpdateFaultDto {
  @ApiProperty({
    enum: FaultMode,
    example: FaultMode.DOWN,
  })
  @IsEnum(FaultMode)
  mode: FaultMode;
}

@ApiTags('Fault Lab')
@Controller('fault-lab')
export class FaultLabController {
  constructor(
    private readonly faultLabService: FaultLabService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List simulated services',
  })
  getServices() {
    return this.faultLabService.getServices();
  }

  @Get(':targetKey/health')
  @ApiOperation({
    summary: 'Check simulated service health',
  })
  checkService(
    @Param('targetKey') targetKey: string,
  ) {
    return this.faultLabService.checkService(targetKey);
  }

  @Patch(':targetKey/mode')
  @ApiOperation({
    summary: 'Inject or remove a simulated failure',
  })
  setMode(
    @Param('targetKey') targetKey: string,
    @Body() dto: UpdateFaultDto,
  ) {
    return this.faultLabService.setMode(
      targetKey,
      dto.mode,
    );
  }
}
