import { useEffect } from 'react';

import {
  useQuery,
  useQueries,
  useQueryClient,
} from '@tanstack/react-query';

import {
  getMonitors,
  getMonitorChecks,
} from '../api/monitors.api';

import {
  getServiceAnalytics,
} from '../api/analytics.api';

import {
  socket,
  SOCKET_EVENTS,
} from '../lib/socket';

import {
  overviewQueryKeys,
} from './useOverview';

export const serviceHealthQueryKeys = {
  monitors: ['monitors'] as const,

  analytics: ['analytics', 'services'] as const,

  checks: (monitorId: string) =>
    ['monitors', monitorId, 'checks'] as const,
};

export function useServiceHealth() {
  const queryClient = useQueryClient();

  const monitors = useQuery({
    queryKey: serviceHealthQueryKeys.monitors,

    queryFn: ({ signal }) =>
      getMonitors(signal),

    staleTime: 5000,
    refetchInterval: 15000,
  });

  const analytics = useQuery({
    queryKey: serviceHealthQueryKeys.analytics,

    queryFn: ({ signal }) =>
      getServiceAnalytics(signal),

    staleTime: 5000,
    refetchInterval: 15000,
  });

  const monitorList = monitors.data ?? [];

  const historyQueries = useQueries({
    queries: monitorList.map((monitor) => ({
      queryKey: serviceHealthQueryKeys.checks(
        monitor.id,
      ),

      queryFn: ({ signal }: {
        signal: AbortSignal;
      }) =>
        getMonitorChecks(monitor.id, signal),

      staleTime: 5000,
      refetchInterval: 15000,
    })),
  });

  useEffect(() => {
    let refreshTimer:
      ReturnType<typeof setTimeout> | undefined;

    function refreshHealthData() {
      if (refreshTimer !== undefined) {
        return;
      }

      refreshTimer = setTimeout(() => {
        refreshTimer = undefined;

        void queryClient.invalidateQueries({
          queryKey: ['monitors'],
        });

        void queryClient.invalidateQueries({
          queryKey: ['analytics'],
        });

        void queryClient.invalidateQueries({
          queryKey: overviewQueryKeys.incidents,
        });
      }, 750);
    }

    socket.on(
      SOCKET_EVENTS.HEALTH_CHECK,
      refreshHealthData,
    );

    socket.on(
      SOCKET_EVENTS.MONITOR_STATUS,
      refreshHealthData,
    );

    socket.on(
      SOCKET_EVENTS.ANALYTICS_UPDATED,
      refreshHealthData,
    );

    socket.on(
      SOCKET_EVENTS.INCIDENT_CREATED,
      refreshHealthData,
    );

    socket.on(
      SOCKET_EVENTS.INCIDENT_RESOLVED,
      refreshHealthData,
    );

    socket.on('connect', refreshHealthData);

    return () => {
      if (refreshTimer !== undefined) {
        clearTimeout(refreshTimer);
      }

      socket.off(
        SOCKET_EVENTS.HEALTH_CHECK,
        refreshHealthData,
      );

      socket.off(
        SOCKET_EVENTS.MONITOR_STATUS,
        refreshHealthData,
      );

      socket.off(
        SOCKET_EVENTS.ANALYTICS_UPDATED,
        refreshHealthData,
      );

      socket.off(
        SOCKET_EVENTS.INCIDENT_CREATED,
        refreshHealthData,
      );

      socket.off(
        SOCKET_EVENTS.INCIDENT_RESOLVED,
        refreshHealthData,
      );

      socket.off('connect', refreshHealthData);
    };
  }, [queryClient]);

  const services = monitorList.map(
    (monitor, index) => {
      const history = historyQueries[index];

      return {
        monitor,

        analytics: analytics.data?.services.find(
          (service) =>
            service.monitorId === monitor.id,
        ),

        checks: history?.data ?? [],

        isLoading: history?.isPending ?? true,

        hasError: history?.isError ?? false,
      };
    },
  );

  return {
    services,

    isLoading: monitors.isPending,

    isFetching:
      monitors.isFetching ||
      analytics.isFetching ||
      historyQueries.some(
        (query) => query.isFetching,
      ),

    hasError:
      monitors.isError ||
      analytics.isError ||
      historyQueries.some(
        (query) => query.isError,
      ),

    monitorsError: monitors.isError,

    window: analytics.data?.window ?? '24h',
  };
}