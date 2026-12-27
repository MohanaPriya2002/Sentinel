
import { Logger } from '@nestjs/common';

import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';

import {
  RealtimeEvent,
  HealthCheckEvent,
  MonitorStatusEvent,
  IncidentEvent,
  AnalyticsUpdatedEvent,
} from './realtime.events';

@WebSocketGateway({
  namespace: '/realtime',
  cors: {
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ],
  },
})
export class RealtimeGateway
  implements
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(
    RealtimeGateway.name,
  );

  afterInit() {
    this.logger.log(
      'Sentinel WebSocket gateway initialized',
    );
  }

  handleConnection(client: Socket) {
    this.logger.log(
      `Client connected: ${client.id}`,
    );

    client.emit(RealtimeEvent.CONNECTED, {
      message: 'Connected to Sentinel',
      timestamp: new Date().toISOString(),
    });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(
      `Client disconnected: ${client.id}`,
    );
  }

  @SubscribeMessage('sentinel.ping')
  handlePing() {
    return {
      event: 'sentinel.pong',
      data: {
        status: 'connected',
        timestamp: new Date().toISOString(),
      },
    };
  }

  emitHealthCheck(payload: HealthCheckEvent) {
    this.server.emit(
      RealtimeEvent.HEALTH_CHECK_COMPLETED,
      payload,
    );
  }

  emitMonitorStatus(payload: MonitorStatusEvent) {
    this.server.emit(
      RealtimeEvent.MONITOR_STATUS_CHANGED,
      payload,
    );
  }

  emitIncidentCreated(payload: IncidentEvent) {
    this.server.emit(
      RealtimeEvent.INCIDENT_CREATED,
      payload,
    );
  }

  emitIncidentResolved(payload: IncidentEvent) {
    this.server.emit(
      RealtimeEvent.INCIDENT_RESOLVED,
      payload,
    );
  }

  emitAnalyticsUpdated(
    payload: AnalyticsUpdatedEvent,
  ) {
    this.server.emit(
      RealtimeEvent.ANALYTICS_UPDATED,
      payload,
    );
  }
}
