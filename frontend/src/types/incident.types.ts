export interface IncidentSummary {
  totalIncidents: number;
  activeIncidents: number;
  resolvedIncidents: number;
  meanTimeToRecoverySeconds: number | null;
}

export type IncidentStatus =
  | 'OPEN'
  | 'RESOLVED';

export interface IncidentMonitor {
  id: string;
  name: string;
  targetKey: string;
  intervalSeconds: number;
  timeoutMs: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Incident {
  id: string;
  monitorId: string;
  monitor: IncidentMonitor | null;
  title: string;
  description: string;
  severity: string;
  status: IncidentStatus;
  startedAt: string;
  resolvedAt: string | null;
}