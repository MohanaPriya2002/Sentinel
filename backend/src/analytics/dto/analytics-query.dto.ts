
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsUUID,
} from 'class-validator';

export enum AnalyticsWindow {
  ONE_HOUR = '1h',
  ONE_DAY = '24h',
  SEVEN_DAYS = '7d',
  THIRTY_DAYS = '30d',
}

export class AnalyticsQueryDto {
  @ApiPropertyOptional({
    enum: AnalyticsWindow,
    default: AnalyticsWindow.ONE_DAY,
  })
  @IsOptional()
  @IsEnum(AnalyticsWindow)
  window?: AnalyticsWindow = AnalyticsWindow.ONE_DAY;

  @ApiPropertyOptional({
    description: 'Filter by monitor UUID',
  })
  @IsOptional()
  @IsUUID()
  monitorId?: string;
}
