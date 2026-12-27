
import { createContext } from 'react';

import type {
  ConnectionStatus,
} from '../hooks/useSocketConnection';

export interface ConnectionContextValue {
  status: ConnectionStatus;
  isConnected: boolean;
}

export const ConnectionContext =
  createContext<ConnectionContextValue | null>(
    null,
  );
