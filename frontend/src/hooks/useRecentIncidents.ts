import { useEffect } from 'react';

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  getIncidents,
} from '../api/incidents.api';

import {
  socket,
  SOCKET_EVENTS,
} from '../lib/socket';

export const recentIncidentsQueryKey =
  ['incidents', 'list'] as const;

export function useRecentIncidents() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: recentIncidentsQueryKey,

    queryFn: ({ signal }) =>
      getIncidents(signal),

    staleTime: 5000,

    refetchInterval: 15000,

    retry: 1,
  });

  useEffect(() => {
    function refreshIncidents() {
      void queryClient.invalidateQueries({
        queryKey: recentIncidentsQueryKey,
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

  const incidents = [...(query.data ?? [])]
    .sort(
      (a, b) =>
        new Date(b.startedAt).getTime() -
        new Date(a.startedAt).getTime(),
    );

  return {
    ...query,

    incidents: incidents.slice(0, 5),

    activeCount: incidents.filter(
      (incident) => incident.status === 'OPEN',
    ).length,

    totalCount: incidents.length,
  };
}