import { useQuery } from '@tanstack/react-query';

import {
  getLatencyAnalytics,
} from '../api/analytics.api';

import type {
  AnalyticsWindow,
} from '../types/analytics.types';

export const latencyQueryKeys = {
  all: ['analytics', 'latency'] as const,

  trends: (
    window: AnalyticsWindow,
    monitorId?: string,
  ) =>
    [
      'analytics',
      'latency',
      window,
      monitorId ?? 'all',
    ] as const,
};

export function useLatencyAnalytics(
  window: AnalyticsWindow = '24h',
  monitorId?: string,
) {
  return useQuery({
    queryKey: latencyQueryKeys.trends(
      window,
      monitorId,
    ),

    queryFn: ({ signal }) =>
      getLatencyAnalytics(
        {
          window,
          monitorId,
        },
        signal,
      ),

    staleTime: 5000,

    refetchInterval: 15000,

    retry: 1,
  });
}