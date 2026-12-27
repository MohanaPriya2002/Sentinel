
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';

import { Monitor } from './entities/monitor.entity';
import { CreateMonitorDto } from './dto/create-monitor.dto';

@Injectable()
export class MonitorsService {
  constructor(
    @InjectRepository(Monitor)
    private readonly monitorRepository: Repository<Monitor>,
  ) {}

  async create(dto: CreateMonitorDto): Promise<Monitor> {
    const existingMonitor =
      await this.monitorRepository.findOneBy({
        targetKey: dto.targetKey,
      });

    if (existingMonitor) {
      throw new ConflictException(
        `A monitor for '${dto.targetKey}' already exists`,
      );
    }

    const monitor = this.monitorRepository.create(dto);

    try {
      return await this.monitorRepository.save(monitor);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError?.code === '23505'
      ) {
        throw new ConflictException(
          `A monitor for '${dto.targetKey}' already exists`,
        );
      }

      throw error;
    }
  }

  async findAll(): Promise<Monitor[]> {
    return this.monitorRepository.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<Monitor> {
    const monitor = await this.monitorRepository.findOneBy({
      id,
    });

    if (!monitor) {
      throw new NotFoundException(
        `Monitor ${id} not found`,
      );
    }

    return monitor;
  }

  async toggle(id: string): Promise<Monitor> {
    const monitor = await this.findOne(id);

    monitor.isActive = !monitor.isActive;

    return this.monitorRepository.save(monitor);
  }
}
