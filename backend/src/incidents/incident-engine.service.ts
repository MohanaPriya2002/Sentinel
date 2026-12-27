
import { Injectable } from '@nestjs/common';
import { EntityManager, In } from 'typeorm';

import {
  Incident,
  IncidentStatus,
  IncidentSeverity,
} from './entities/incident.entity';

import {
  HealthCheck,
  HealthStatus,
} from '../monitors/entities/health-check.entity';

import { Monitor } from '../monitors/entities/monitor.entity';

@Injectable()
export class IncidentEngineService {
  private readonly failureThreshold = 3;
  private readonly recoveryThreshold = 2;

  async evaluate(
    manager: EntityManager,
    monitor: Monitor,
  ): Promise<Incident | null> {
    const checkRepository =
      manager.getRepository(HealthCheck);

    const incidentRepository =
      manager.getRepository(Incident);

    const recentChecks = await checkRepository.find({
      where: {
        monitorId: monitor.id,
      },
      order: {
        checkedAt: 'DESC',
        id: 'DESC',
      },
      take: this.failureThreshold,
    });

    const activeIncident =
      await incidentRepository.findOne({
        where: {
          monitorId: monitor.id,
          status: In([
            IncidentStatus.OPEN,
            IncidentStatus.INVESTIGATING,
          ]),
        },
      });

    const consecutiveFailures =
      recentChecks.length >= this.failureThreshold &&
      recentChecks
        .slice(0, this.failureThreshold)
        .every(
          (check) => check.status === HealthStatus.DOWN,
        );

    const confirmedRecovery =
      recentChecks.length >= this.recoveryThreshold &&
      recentChecks
        .slice(0, this.recoveryThreshold)
        .every(
          (check) => check.status === HealthStatus.UP,
        );

    // Open a new incident.
    if (!activeIncident && consecutiveFailures) {
      const incident = incidentRepository.create({
        monitorId: monitor.id,
        title: `${monitor.name} unavailable`,
        description:
          'Three consecutive failed health checks detected.',
        severity: IncidentSeverity.HIGH,
        status: IncidentStatus.OPEN,
        resolvedAt: null,
      });

      return incidentRepository.save(incident);
    }

    // Resolve an existing incident.
    if (activeIncident && confirmedRecovery) {
      activeIncident.status = IncidentStatus.RESOLVED;
      activeIncident.resolvedAt = new Date();

      return incidentRepository.save(activeIncident);
    }

    return null;
  }
}
