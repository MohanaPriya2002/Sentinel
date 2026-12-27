import { useQuery } from '@tanstack/react-query';

import {
  getAnalyticsOverview,
} from '../api/analytics.api';

import {
  getIncidentSummary,
} from '../api/incidents.api';

export const overviewQueryKeys = {
  analytics: ['analytics', 'overview'] as const,
  incidents: ['incidents', 'summary'] as const,
};

export function useOverview() {
  const analytics = useQuery({
    queryKey: overviewQueryKeys.analytics,

    queryFn: ({ signal }) =>
      getAnalyticsOverview(signal),

    staleTime: 5000,

    refetchInterval: 15000,

    retry: 1,
  });

  const incidents = useQuery({
    queryKey: overviewQueryKeys.incidents,

    queryFn: ({ signal }) =>
      getIncidentSummary(signal),

    staleTime: 5000,

    refetchInterval: 15000,

    retry: 1,
  });

  return {
    analytics,
    incidents,
  };
}