
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { IncidentsController } from './incidents.controller';
import { IncidentsService } from './incidents.service';
import { IncidentEngineService } from './incident-engine.service';

import { Incident } from './entities/incident.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Incident]),
  ],

  controllers: [
    IncidentsController,
  ],

  providers: [
    IncidentsService,
    IncidentEngineService,
  ],

  exports: [
    IncidentEngineService,
  ],
})
export class IncidentsModule {}
