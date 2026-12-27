
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';

import {
  Incident,
  IncidentStatus,
} from './entities/incident.entity';

@Injectable()
export class IncidentsService {
  constructor(
    @InjectRepository(Incident)
    private readonly incidentRepository:
      Repository<Incident>,
  ) {}

  async findAll() {
    return this.incidentRepository.find({
      relations: {
        monitor: true,
      },
      order: {
        startedAt: 'DESC',
      },
      take: 100,
    });
  }

  async findActive() {
    return this.incidentRepository.find({
      where: {
        status: In([
          IncidentStatus.OPEN,
          IncidentStatus.INVESTIGATING,
        ]),
      },
      relations: {
        monitor: true,
      },
      order: {
        startedAt: 'DESC',
      },
    });
  }

  async findOne(id: string) {
    const incident =
      await this.incidentRepository.findOne({
        where: {
          id,
        },
        relations: {
          monitor: true,
        },
      });

    if (!incident) {
      throw new NotFoundException(
        `Incident ${id} not found`,
      );
    }

    return incident;
  }

  async getSummary() {
    const [total, active, resolved, recovery] =
      await Promise.all([
        this.incidentRepository.count(),

        this.incidentRepository.count({
          where: {
            status: In([
              IncidentStatus.OPEN,
              IncidentStatus.INVESTIGATING,
            ]),
          },
        }),

        this.incidentRepository.count({
          where: {
            status: IncidentStatus.RESOLVED,
          },
        }),

        this.incidentRepository
          .createQueryBuilder('incident')
          .select(
            `AVG(
              EXTRACT(
                EPOCH FROM (
                  incident."resolvedAt" -
                  incident."startedAt"
                )
              )
            )`,
            'mttr',
          )
          .where('incident.status = :status', {
            status: IncidentStatus.RESOLVED,
          })
          .andWhere(
            'incident."resolvedAt" IS NOT NULL',
          )
          .getRawOne<{ mttr: string | null }>(),
      ]);

    const mttr = recovery?.mttr;

    return {
      totalIncidents: total,
      activeIncidents: active,
      resolvedIncidents: resolved,
      meanTimeToRecoverySeconds:
        mttr == null
          ? null
          : Math.round(Number(mttr)),
    };
  }
}
