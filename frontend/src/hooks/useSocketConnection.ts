
import { useEffect, useState } from 'react';

import { socket } from '../lib/socket';

export type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'disconnected';

export function useSocketConnection() {
  const [status, setStatus] =
    useState<ConnectionStatus>(
      socket.connected
        ? 'connected'
        : 'connecting',
    );

  useEffect(() => {
    function handleConnect() {
      setStatus('connected');
    }

    function handleDisconnect() {
      setStatus('disconnected');
    }

    function handleError() {
      setStatus('disconnected');
    }

    function handleReconnectAttempt() {
      setStatus('connecting');
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleError);

    socket.io.on(
      'reconnect_attempt',
      handleReconnectAttempt,
    );

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleError);

      socket.io.off(
        'reconnect_attempt',
        handleReconnectAttempt,
      );

      socket.disconnect();
    };
  }, []);

  return {
    status,
    isConnected: status === 'connected',
  };
}
