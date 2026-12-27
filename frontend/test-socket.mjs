
import { io } from 'socket.io-client';

const socket = io(
  'http://127.0.0.1:4000/realtime',
  {
    transports: ['websocket'],
    reconnection: true,
  },
);

function logEvent(event, data) {
  const timestamp = new Date().toLocaleTimeString();

  console.log(`\n[${timestamp}] ${event}`);
  console.log(JSON.stringify(data, null, 2));
}

socket.on('connect', () => {
  console.log('\nConnected to Sentinel');
  console.log('Socket ID:', socket.id);

  socket.emit('sentinel.ping');
});

const events = [
  'sentinel.connected',
  'sentinel.pong',
  'health.check.completed',
  'monitor.status.changed',
  'incident.created',
  'incident.resolved',
  'analytics.updated',
];

events.forEach((event) => {
  socket.on(event, (data) => {
    logEvent(event, data);
  });
});

socket.on('connect_error', (error) => {
  console.error(
    'Connection failed:',
    error.message,
  );
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});

process.on('SIGINT', () => {
  socket.disconnect();
  process.exit(0);
});
