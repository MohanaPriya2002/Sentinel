
import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';

import { AnalyticsService } from './analytics.service';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
  ) {}

  @Get('overview')
  @ApiOperation({
    summary: 'Get system-wide reliability metrics',
  })
  getOverview(@Query() query: AnalyticsQueryDto) {
    return this.analyticsService.getOverview(query);
  }

  @Get('services')
  @ApiOperation({
    summary: 'Get individual service reliability metrics',
  })
  getServices(@Query() query: AnalyticsQueryDto) {
    return this.analyticsService.getServices(query);
  }

  @Get('latency')
  @ApiOperation({
    summary: 'Get historical latency trends',
  })
  getLatency(@Query() query: AnalyticsQueryDto) {
    return this.analyticsService.getLatency(query);
  }

  @Get('slo')
  @ApiOperation({
    summary: 'Get SLO compliance and error budgets',
  })
  getSlo(@Query() query: AnalyticsQueryDto) {
    return this.analyticsService.getSlo(query);
  }

  @Get('incidents')
  @ApiOperation({
    summary: 'Get incident recovery analytics',
  })
  getIncidents(@Query() query: AnalyticsQueryDto) {
    return this.analyticsService.getIncidents(query);
  }
}
