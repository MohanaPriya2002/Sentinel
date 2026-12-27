
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MonitorsController } from './monitors.controller';
import { MonitorsService } from './monitors.service';

import { HealthChecksController } from './health-checks.controller';
import { HealthChecksService } from './health-checks.service';

import { Monitor } from './entities/monitor.entity';
import { HealthCheck } from './entities/health-check.entity';

import { IncidentsModule } from '../incidents/incidents.module';
import { RealtimeModule } from '../realtime/realtime.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Monitor,
      HealthCheck,
    ]),

    IncidentsModule,
    RealtimeModule,
  ],

  controllers: [
    MonitorsController,
    HealthChecksController,
  ],

  providers: [
    MonitorsService,
    HealthChecksService,
  ],

  exports: [
    MonitorsService,
    HealthChecksService,
    TypeOrmModule,
  ],
})
export class MonitorsModule {}
