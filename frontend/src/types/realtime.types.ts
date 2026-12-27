export type MonitorHealthStatus =
  | 'UP'
  | 'DOWN'
  | 'DEGRADED';

export interface HealthCheckEvent {
  monitorId: string;
  status: MonitorHealthStatus;
  responseTimeMs: number | null;
  statusCode: number | null;
  checkedAt: string;
}

export interface MonitorStatusEvent {
  monitorId: string;
  previousStatus: MonitorHealthStatus;
  currentStatus: MonitorHealthStatus;
  timestamp: string;
}

export interface IncidentEvent {
  incidentId: string;
  monitorId: string;
  title: string;
  severity: string;
  status: string;
  startedAt: string;
  resolvedAt: string | null;
}

export interface AnalyticsUpdatedEvent {
  monitorId: string;
  timestamp: string;
}

export type ActivityKind =
  | 'health-check'
  | 'status-change'
  | 'incident-created'
  | 'incident-resolved';

export type ActivityTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export interface ActivityEvent {
  id: string;
  kind: ActivityKind;
  monitorId: string;
  title: string;
  description: string;
  timestamp: string;
  tone: ActivityTone;
}