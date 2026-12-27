
import { Controller, Get } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

import { HealthService } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly healthService: HealthService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Check Sentinel system health',
  })
  @ApiResponse({
    status: 200,
    description: 'System is operational',
  })
  @ApiResponse({
    status: 503,
    description: 'Database is unavailable',
  })
  check() {
    return this.healthService.check();
  }
}
