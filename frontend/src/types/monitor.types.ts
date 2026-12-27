export type HealthCheckStatus =
  | 'UP'
  | 'DOWN'
  | 'DEGRADED';

export type MonitorTargetKey =
  | 'auth'
  | 'payment'
  | 'notification';

export interface Monitor {
  id: string;
  name: string;
  targetKey: string;
  intervalSeconds: number;
  timeoutMs: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HealthCheck {
  id: string;
  monitorId: string;
  status: HealthCheckStatus;
  responseTimeMs: number | null;
  statusCode: number | null;
  errorMessage: string | null;
  checkedAt: string;
}

export interface HealthCheckHistoryResponse {
  value: HealthCheck[];
  Count: number;
}

export interface CreateMonitorPayload {
  name: string;
  targetKey: MonitorTargetKey;
  intervalSeconds?: number;
  timeoutMs?: number;
}

export type MonitorDisplayStatus =
  | 'operational'
  | 'degraded'
  | 'down'
  | 'paused'
  | 'unknown';

export const MONITOR_TARGETS: {
  value: MonitorTargetKey;
  label: string;
}[] = [
  {
    value: 'auth',
    label: 'Authentication Service',
  },
  {
    value: 'payment',
    label: 'Payment Service',
  },
  {
    value: 'notification',
    label: 'Notification Service',
  },
];

export const MONITOR_LIMITS = {
  nameMaxLength: 100,

  interval: {
    min: 10,
    max: 3600,
    default: 30,
  },

  timeout: {
    min: 1000,
    max: 30000,
    default: 5000,
  },
} as const;
