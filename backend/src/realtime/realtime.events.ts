
export enum RealtimeEvent {
  CONNECTED = 'sentinel.connected',
  HEALTH_CHECK_COMPLETED = 'health.check.completed',
  MONITOR_STATUS_CHANGED = 'monitor.status.changed',
  INCIDENT_CREATED = 'incident.created',
  INCIDENT_RESOLVED = 'incident.resolved',
  ANALYTICS_UPDATED = 'analytics.updated',
}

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
