
import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

import { DataSource } from 'typeorm';

@Injectable()
export class HealthService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async check() {
    const startTime = performance.now();

    try {
      await this.dataSource.query('SELECT 1');

      return {
        service: 'Sentinel API',
        status: 'healthy',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),

        database: {
          status: 'connected',
          latencyMs: Number(
            (performance.now() - startTime).toFixed(2),
          ),
        },
      };
    } catch {
      throw new ServiceUnavailableException({
        service: 'Sentinel API',
        status: 'unhealthy',
        timestamp: new Date().toISOString(),

        database: {
          status: 'disconnected',
        },
      });
    }
  }
}
