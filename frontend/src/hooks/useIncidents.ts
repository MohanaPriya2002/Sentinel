import { useEffect } from 'react';

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  getIncidents,
  getIncidentSummary,
} from '../api/incidents.api';

import {
  socket,
  SOCKET_EVENTS,
} from '../lib/socket';

import {
  recentIncidentsQueryKey,
} from './useRecentIncidents';

import {
  overviewQueryKeys,
} from './useOverview';

export function useIncidents() {
  const queryClient = useQueryClient();

  const history = useQuery({
    queryKey: recentIncidentsQueryKey,

    queryFn: ({ signal }) =>
      getIncidents(signal),

    staleTime: 5000,
    refetchInterval: 15000,
    retry: 1,
  });

  const summary = useQuery({
    queryKey: overviewQueryKeys.incidents,

    queryFn: ({ signal }) =>
      getIncidentSummary(signal),

    staleTime: 5000,
    refetchInterval: 15000,
    retry: 1,
  });

  useEffect(() => {
    function refreshIncidents() {
      void queryClient.invalidateQueries({
        queryKey: ['incidents'],
      });
    }

    socket.on(
      SOCKET_EVENTS.INCIDENT_CREATED,
      refreshIncidents,
    );

    socket.on(
      SOCKET_EVENTS.INCIDENT_RESOLVED,
      refreshIncidents,
    );

    socket.on('connect', refreshIncidents);

    return () => {
      socket.off(
        SOCKET_EVENTS.INCIDENT_CREATED,
        refreshIncidents,
      );

      socket.off(
        SOCKET_EVENTS.INCIDENT_RESOLVED,
        refreshIncidents,
      );

      socket.off('connect', refreshIncidents);
    };
  }, [queryClient]);

  const incidents = [...(history.data ?? [])]
    .sort(
      (a, b) =>
        new Date(b.startedAt).getTime() -
        new Date(a.startedAt).getTime(),
    );

  async function refresh() {
    await Promise.all([
      history.refetch(),
      summary.refetch(),
    ]);
  }

  return {
    incidents,
    summary: summary.data,

    isLoading: history.isPending,
    isSummaryLoading: summary.isPending,

    isFetching:
      history.isFetching ||
      summary.isFetching,

    historyError: history.isError,
    summaryError: summary.isError,

    refresh,
  };
}
