
import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Monitor } from './entities/monitor.entity';
import { HealthCheck } from './entities/health-check.entity';
import { CreateHealthCheckDto } from './dto/create-health-check.dto';

import { IncidentEngineService } from '../incidents/incident-engine.service';
import { IncidentStatus } from '../incidents/entities/incident.entity';

import { RealtimeGateway } from '../realtime/realtime.gateway';

@Injectable()
export class HealthChecksService {
  private readonly logger = new Logger(
    HealthChecksService.name,
  );

  constructor(
    @InjectRepository(HealthCheck)
    private readonly healthCheckRepository:
      Repository<HealthCheck>,

    private readonly dataSource: DataSource,

    private readonly incidentEngine:
      IncidentEngineService,

    private readonly realtimeGateway:
      RealtimeGateway,
  ) {}

  async record(
    monitorId: string,
    dto: CreateHealthCheckDto,
  ) {
    const result = await this.dataSource.transaction(
      'READ COMMITTED',
      async (manager) => {
        const monitorRepository =
          manager.getRepository(Monitor);

        const checkRepository =
          manager.getRepository(HealthCheck);

        // Prevent concurrent updates to the same monitor.
        const monitor =
          await monitorRepository.findOne({
            where: {
              id: monitorId,
            },
            lock: {
              mode: 'pessimistic_write',
            },
          });

        if (!monitor) {
          throw new NotFoundException(
            'Monitor not found',
          );
        }

        if (!monitor.isActive) {
          throw new ConflictException(
            'Monitor is paused',
          );
        }

        // Retrieve the previous health status.
        const previousCheck =
          await checkRepository.findOne({
            where: {
              monitorId,
            },
            order: {
              checkedAt: 'DESC',
              id: 'DESC',
            },
          });

        // Create the new health-check record.
        const healthCheck = checkRepository.create({
          monitorId,
          status: dto.status,
          responseTimeMs: dto.responseTimeMs ?? null,
          statusCode: dto.statusCode ?? null,
          errorMessage: dto.errorMessage ?? null,
        });

        const savedCheck =
          await checkRepository.save(healthCheck);

        // Evaluate automatic incident management.
        const incident =
          await this.incidentEngine.evaluate(
            manager,
            monitor,
          );

        return {
          savedCheck,
          previousCheck,
          incident,
        };
      },
    );

    // Database transaction has committed successfully.
    const {
      savedCheck,
      previousCheck,
      incident,
    } = result;

    if (incident) {
      this.logger.log(
        `Incident ${incident.status}: ` +
        `${incident.title}`,
      );
    }

    // WebSocket failures must not invalidate
    // successfully committed database records.
    try {
      // Event 1: Every completed health check.
      this.realtimeGateway.emitHealthCheck({
        monitorId: savedCheck.monitorId,
        status: savedCheck.status,
        responseTimeMs: savedCheck.responseTimeMs,
        statusCode: savedCheck.statusCode,
        checkedAt: savedCheck.checkedAt.toISOString(),
      });

      // Event 2: Monitor status transition.
      if (
        previousCheck &&
        previousCheck.status !== savedCheck.status
      ) {
        this.realtimeGateway.emitMonitorStatus({
          monitorId: savedCheck.monitorId,
          previousStatus: previousCheck.status,
          currentStatus: savedCheck.status,
          timestamp: savedCheck.checkedAt.toISOString(),
        });

        this.logger.log(
          `Monitor ${monitorId}: ` +
          `${previousCheck.status} -> ` +
          `${savedCheck.status}`,
        );
      }

      // Events 3 and 4: Incident lifecycle.
      if (incident) {
        const incidentPayload = {
          incidentId: incident.id,
          monitorId: incident.monitorId,
          title: incident.title,
          severity: incident.severity,
          status: incident.status,
          startedAt: incident.startedAt.toISOString(),
          resolvedAt:
            incident.resolvedAt?.toISOString() ?? null,
        };

        if (incident.status === IncidentStatus.OPEN) {
          this.realtimeGateway.emitIncidentCreated(
            incidentPayload,
          );
        }

        if (
          incident.status === IncidentStatus.RESOLVED
        ) {
          this.realtimeGateway.emitIncidentResolved(
            incidentPayload,
          );
        }
      }

      // Event 5: Notify analytics consumers.
      this.realtimeGateway.emitAnalyticsUpdated({
        monitorId: savedCheck.monitorId,
        timestamp: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.error(
        'Failed to broadcast real-time events',
        error instanceof Error
          ? error.stack
          : String(error),
      );
    }

    return savedCheck;
  }

  async findByMonitor(monitorId: string) {
    return this.healthCheckRepository.find({
      where: {
        monitorId,
      },
      order: {
        checkedAt: 'DESC',
      },
      take: 100,
    });
  }
}
