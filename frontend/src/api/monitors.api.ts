import { api } from './client';

import type {
  Monitor,
  HealthCheck,
  HealthCheckHistoryResponse,
  CreateMonitorPayload,
} from '../types/monitor.types';

export async function getMonitors(
  signal?: AbortSignal,
): Promise<Monitor[]> {
  const { data } = await api.get<
    Monitor[] | { value: Monitor[] }
  >('/monitors', { signal });

  const monitors = Array.isArray(data)
    ? data
    : data.value;

  if (!Array.isArray(monitors)) {
    throw new Error('Invalid monitors response');
  }

  return monitors;
}

export async function getMonitor(
  monitorId: string,
  signal?: AbortSignal,
): Promise<Monitor> {
  const { data } = await api.get<Monitor>(
    `/monitors/${encodeURIComponent(monitorId)}`,
    { signal },
  );

  return data;
}

export async function createMonitor(
  payload: CreateMonitorPayload,
): Promise<Monitor> {
  const { data } = await api.post<Monitor>(
    '/monitors',
    payload,
  );

  return data;
}

export async function toggleMonitor(
  monitorId: string,
): Promise<Monitor> {
  const { data } = await api.patch<Monitor>(
    `/monitors/${encodeURIComponent(monitorId)}/toggle`,
  );

  return data;
}

export async function getMonitorChecks(
  monitorId: string,
  signal?: AbortSignal,
): Promise<HealthCheck[]> {
  const { data } = await api.get<
    HealthCheck[] | HealthCheckHistoryResponse
  >(
    `/monitors/${encodeURIComponent(monitorId)}/checks`,
    { signal },
  );

  const checks = Array.isArray(data)
    ? data
    : data.value;

  if (!Array.isArray(checks)) {
    throw new Error(
      'Invalid health check history response',
    );
  }

  return [...checks].sort(
    (a, b) =>
      new Date(b.checkedAt).getTime() -
      new Date(a.checkedAt).getTime(),
  );
}
