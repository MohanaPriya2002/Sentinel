import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import axios from 'axios';

import {
  createMonitor,
  toggleMonitor,
} from '../api/monitors.api';

import {
  useServiceHealth,
  serviceHealthQueryKeys,
} from './useServiceHealth';

import {
  overviewQueryKeys,
} from './useOverview';

import type {
  Monitor,
  HealthCheck,
  MonitorDisplayStatus,
} from '../types/monitor.types';

export function getMonitorDisplayStatus(
  monitor: Monitor,
  latestCheck?: HealthCheck,
): MonitorDisplayStatus {
  if (!monitor.isActive) {
    return 'paused';
  }

  if (!latestCheck) {
    return 'unknown';
  }

  const checkedAt = new Date(
    latestCheck.checkedAt,
  ).getTime();

  const maximumAge =
    (monitor.intervalSeconds * 3) * 1000 +
    monitor.timeoutMs;

  if (
    !Number.isFinite(checkedAt) ||
    Date.now() - checkedAt > maximumAge
  ) {
    return 'unknown';
  }

  switch (latestCheck.status) {
    case 'UP':
      return 'operational';

    case 'DEGRADED':
      return 'degraded';

    case 'DOWN':
      return 'down';

    default:
      return 'unknown';
  }
}

export function getMonitorErrorMessage(
  error: unknown,
): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
      return message.join('. ');
    }

    if (typeof message === 'string') {
      return message;
    }

    if (!error.response) {
      return 'Unable to reach the Sentinel API.';
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred.';
}

export function useMonitorManagement() {
  const queryClient = useQueryClient();

  const serviceHealth = useServiceHealth();

  async function invalidateMonitorData() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: serviceHealthQueryKeys.monitors,
      }),

      queryClient.invalidateQueries({
        queryKey: ['analytics'],
      }),

      queryClient.invalidateQueries({
        queryKey: overviewQueryKeys.incidents,
      }),
    ]);
  }

  const createMutation = useMutation({
    mutationFn: createMonitor,

    retry: false,

    onSuccess: async () => {
      await invalidateMonitorData();
    },
  });

  const toggleMutation = useMutation({
    mutationFn: toggleMonitor,

    retry: false,

    onSuccess: async () => {
      await invalidateMonitorData();
    },
  });

  const monitors = serviceHealth.services.map(
    (service) => {
      const latestCheck = service.checks[0];

      return {
        ...service,

        latestCheck,

        displayStatus: getMonitorDisplayStatus(
          service.monitor,
          service.hasError
            ? undefined
            : latestCheck,
        ),
      };
    },
  );

  const summary = {
    total: monitors.length,

    active: monitors.filter(
      ({ monitor }) => monitor.isActive,
    ).length,

    paused: monitors.filter(
      ({ monitor }) => !monitor.isActive,
    ).length,

    operational: monitors.filter(
      ({ displayStatus }) =>
        displayStatus === 'operational',
    ).length,

    degraded: monitors.filter(
      ({ displayStatus }) =>
        displayStatus === 'degraded',
    ).length,

    down: monitors.filter(
      ({ displayStatus }) =>
        displayStatus === 'down',
    ).length,

    unknown: monitors.filter(
      ({ displayStatus }) =>
        displayStatus === 'unknown',
    ).length,
  };

  return {
    ...serviceHealth,

    monitors,
    summary,

    createMutation,
    toggleMutation,

    refresh: invalidateMonitorData,
  };
}
