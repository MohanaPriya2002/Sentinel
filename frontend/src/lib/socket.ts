
import { io } from 'socket.io-client';

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  'http://127.0.0.1:4000/realtime';

export const socket = io(SOCKET_URL, {
  autoConnect: false,

  transports: ['websocket'],

  reconnection: true,
  reconnectionAttempts: Infinity,

  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,

  timeout: 10000,
});

export const SOCKET_EVENTS = {
  CONNECTED: 'sentinel.connected',

  PING: 'sentinel.ping',
  PONG: 'sentinel.pong',

  HEALTH_CHECK: 'health.check.completed',

  MONITOR_STATUS: 'monitor.status.changed',

  INCIDENT_CREATED: 'incident.created',

  INCIDENT_RESOLVED: 'incident.resolved',

  ANALYTICS_UPDATED: 'analytics.updated',
} as const;
