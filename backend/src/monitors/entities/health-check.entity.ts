
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

import { Monitor } from './monitor.entity';

export enum HealthStatus {
  UP = 'UP',
  DOWN = 'DOWN',
  DEGRADED = 'DEGRADED',
}

@Entity('health_checks')
@Index('idx_health_checks_monitor_time', {
  synchronize: false,
})
export class HealthCheck {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  monitorId: string;

  @ManyToOne(() => Monitor, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'monitorId' })
  monitor: Monitor;

  @Column({
    type: 'enum',
    enum: HealthStatus,
  })
  status: HealthStatus;

  @Column({ type: 'int', nullable: true })
  responseTimeMs: number | null;

  @Column({ type: 'int', nullable: true })
  statusCode: number | null;

  @Column({ type: 'text', nullable: true })
  errorMessage: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  checkedAt: Date;
}
