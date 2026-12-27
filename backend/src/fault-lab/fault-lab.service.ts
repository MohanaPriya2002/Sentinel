
import {
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';

export enum FaultMode {
  NORMAL = 'NORMAL',
  SLOW = 'SLOW',
  DOWN = 'DOWN',
}

@Injectable()
export class FaultLabService {
  private readonly services = new Map<string, FaultMode>([
    ['auth', FaultMode.NORMAL],
    ['payment', FaultMode.NORMAL],
    ['notification', FaultMode.NORMAL],
  ]);

  getServices() {
    return Array.from(this.services.entries()).map(
      ([targetKey, mode]) => ({
        targetKey,
        mode,
      }),
    );
  }

  setMode(targetKey: string, mode: FaultMode) {
    if (!this.services.has(targetKey)) {
      throw new NotFoundException('Service not found');
    }

    this.services.set(targetKey, mode);

    return {
      targetKey,
      mode,
      message: 'Fault mode updated successfully',
    };
  }

  async checkService(targetKey: string) {
    const mode = this.services.get(targetKey);

    if (!mode) {
      throw new NotFoundException('Service not found');
    }

    if (mode === FaultMode.DOWN) {
      throw new ServiceUnavailableException(
        `${targetKey} service is unavailable`,
      );
    }

    const delay =
      mode === FaultMode.SLOW
        ? 2500
        : Math.floor(Math.random() * 150) + 50;

    await new Promise<void>((resolve) =>
      setTimeout(resolve, delay),
    );

    return {
      service: targetKey,
      status: 'operational',
      mode,
      timestamp: new Date().toISOString(),
    };
  }
}
