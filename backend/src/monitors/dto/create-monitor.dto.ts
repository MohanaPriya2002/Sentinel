
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsOptional,
  IsIn,
  Min,
  Max,
  MaxLength,
} from 'class-validator';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateMonitorDto {
  @ApiProperty({
    example: 'Payment Service',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    example: 'payment',
    enum: ['auth', 'payment', 'notification'],
  })
  @IsIn(['auth', 'payment', 'notification'])
  targetKey: string;

  @ApiPropertyOptional({
    example: 30,
    default: 30,
  })
  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(3600)
  intervalSeconds?: number;

  @ApiPropertyOptional({
    example: 5000,
    default: 5000,
  })
  @IsOptional()
  @IsInt()
  @Min(1000)
  @Max(30000)
  timeoutMs?: number;
}
