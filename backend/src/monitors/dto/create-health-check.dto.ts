
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  Max,
  MaxLength,
} from 'class-validator';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

import { HealthStatus } from '../entities/health-check.entity';

export class CreateHealthCheckDto {
  @ApiProperty({
    enum: HealthStatus,
    example: HealthStatus.UP,
  })
  @IsEnum(HealthStatus)
  status: HealthStatus;

  @ApiPropertyOptional({
    example: 120,
    nullable: true,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  responseTimeMs?: number | null;

  @ApiPropertyOptional({
    example: 200,
    nullable: true,
  })
  @IsOptional()
  @IsInt()
  @Min(100)
  @Max(599)
  statusCode?: number | null;

  @ApiPropertyOptional({
    example: 'Connection timed out',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  errorMessage?: string | null;
}
