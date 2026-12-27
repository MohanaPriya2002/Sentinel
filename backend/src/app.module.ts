
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { MonitorsModule } from './monitors/monitors.module';
import { IncidentsModule } from './incidents/incidents.module';
import { FaultLabModule } from './fault-lab/fault-lab.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { RealtimeModule } from './realtime/realtime.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    DatabaseModule,
    HealthModule,
    MonitorsModule,
    IncidentsModule,
    FaultLabModule,
    AnalyticsModule,
    RealtimeModule,
  ],
})
export class AppModule {}
