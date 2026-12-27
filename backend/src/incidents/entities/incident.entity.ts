
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

import { Monitor } from '../../monitors/entities/monitor.entity';

export enum IncidentStatus {
  OPEN = 'OPEN',
  INVESTIGATING = 'INVESTIGATING',
  RESOLVED = 'RESOLVED',
}

export enum IncidentSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

@Entity('incidents')
@Index(['monitorId', 'status'])
@Index('uq_active_incident_per_monitor', ['monitorId'], {
  unique: true,
  where: `"status" IN ('OPEN', 'INVESTIGATING')`,
})
export class Incident {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  monitorId: string;

  @ManyToOne(() => Monitor, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'monitorId' })
  monitor: Monitor;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({
    type: 'enum',
    enum: IncidentSeverity,
    default: IncidentSeverity.MEDIUM,
  })
  severity: IncidentSeverity;

  @Column({
    type: 'enum',
    enum: IncidentStatus,
    default: IncidentStatus.OPEN,
  })
  status: IncidentStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  startedAt: Date;

  @Column({
    type: 'timestamptz',
    nullable: true,
  })
  resolvedAt: Date | null;
}