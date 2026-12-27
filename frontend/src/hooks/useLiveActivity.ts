import {
  useEffect,
  useState,
} from 'react';

import {
  useQuery,
} from '@tanstack/react-query';

import {
  getMonitors,
} from '../api/monitors.api';

import {
  socket,
  SOCKET_EVENTS,
} from '../lib/socket';

import type {
  ActivityEvent,
  ActivityTone,
  HealthCheckEvent,
  MonitorStatusEvent,
  IncidentEvent,
  MonitorHealthStatus,
} from '../types/realtime.types';

const MAX_EVENTS = 50;

function getStatusTone(
  status: MonitorHealthStatus,
): ActivityTone {
  switch (status) {
    case 'UP':
      return 'success';

    case 'DEGRADED':
      return 'warning';

    case 'DOWN':
      return 'danger';
  }
}

function getStatusLabel(
  status: MonitorHealthStatus,
): string {
  switch (status) {
    case 'UP':
      return 'Operational';

    case 'DEGRADED':
      return 'Degraded';

    case 'DOWN':
      return 'Down';
  }
}

export function useLiveActivity() {
  const [events, setEvents] =
    useState<ActivityEvent[]>([]);

  const monitors = useQuery({
    queryKey: ['monitors'],

    queryFn: ({ signal }) =>
      getMonitors(signal),

    staleTime: 5000,

    refetchInterval: 15000,
  });

  useEffect(() => {
    function addEvent(event: ActivityEvent) {
      setEvents((previous) => {
        if (
          previous.some(
            (item) => item.id === event.id,
          )
        ) {
          return previous;
        }

        return [event, ...previous]
          .sort(
            (a, b) =>
              new Date(b.timestamp).getTime() -
              new Date(a.timestamp).getTime(),
          )
          .slice(0, MAX_EVENTS);
      });
    }

    function handleHealthCheck(
      payload: HealthCheckEvent,
    ) {
      const details = [
        getStatusLabel(payload.status),

        payload.responseTimeMs !== null
          ? `${Math.round(
              payload.responseTimeMs,
            )} ms`
          : 'No response',

        payload.statusCode !== null
          ? `HTTP ${payload.statusCode}`
          : null,
      ]
        .filter(Boolean)
        .join(' · ');

      addEvent({
        id:
          `health:${payload.monitorId}:` +
          payload.checkedAt,

        kind: 'health-check',

        monitorId: payload.monitorId,

        title: 'Health check completed',

        description: details,

        timestamp: payload.checkedAt,

        tone: getStatusTone(payload.status),
      });
    }

    function handleMonitorStatus(
      payload: MonitorStatusEvent,
    ) {
      addEvent({
        id:
          `status:${payload.monitorId}:` +
          payload.timestamp,

        kind: 'status-change',

        monitorId: payload.monitorId,

        title: 'Service status changed',

        description:
          `${getStatusLabel(
            payload.previousStatus,
          )} → ${getStatusLabel(
            payload.currentStatus,
          )}`,

        timestamp: payload.timestamp,

        tone: getStatusTone(
          payload.currentStatus,
        ),
      });
    }

    function handleIncidentCreated(
      payload: IncidentEvent,
    ) {
      addEvent({
        id: `incident-created:${payload.incidentId}`,

        kind: 'incident-created',

        monitorId: payload.monitorId,

        title: 'Incident created',

        description:
          `${payload.title} · ` +
          `${payload.severity} severity`,

        timestamp: payload.startedAt,

        tone: 'danger',
      });
    }

    function handleIncidentResolved(
      payload: IncidentEvent,
    ) {
      addEvent({
        id: `incident-resolved:${payload.incidentId}`,

        kind: 'incident-resolved',

        monitorId: payload.monitorId,

        title: 'Incident resolved',

        description: payload.title,

        timestamp:
          payload.resolvedAt ??
          new Date().toISOString(),

        tone: 'success',
      });
    }

    socket.on(
      SOCKET_EVENTS.HEALTH_CHECK,
      handleHealthCheck,
    );

    socket.on(
      SOCKET_EVENTS.MONITOR_STATUS,
      handleMonitorStatus,
    );

    socket.on(
      SOCKET_EVENTS.INCIDENT_CREATED,
      handleIncidentCreated,
    );

    socket.on(
      SOCKET_EVENTS.INCIDENT_RESOLVED,
      handleIncidentResolved,
    );

    return () => {
      socket.off(
        SOCKET_EVENTS.HEALTH_CHECK,
        handleHealthCheck,
      );

      socket.off(
        SOCKET_EVENTS.MONITOR_STATUS,
        handleMonitorStatus,
      );

      socket.off(
        SOCKET_EVENTS.INCIDENT_CREATED,
        handleIncidentCreated,
      );

      socket.off(
        SOCKET_EVENTS.INCIDENT_RESOLVED,
        handleIncidentResolved,
      );
    };
  }, []);

  function getMonitorName(
    monitorId: string,
  ): string {
    return (
      monitors.data?.find(
        (monitor) => monitor.id === monitorId,
      )?.name ??
      `Monitor ${monitorId.slice(0, 8)}`
    );
  }

  function clearEvents() {
    setEvents([]);
  }

  return {
    events,
    getMonitorName,
    clearEvents,
  };
}