
import type { ReactNode } from 'react';

import {
  ConnectionContext,
} from './connection-context';

import {
  useSocketConnection,
} from '../hooks/useSocketConnection';

interface ConnectionProviderProps {
  children: ReactNode;
}

export function ConnectionProvider({
  children,
}: ConnectionProviderProps) {
  const connection = useSocketConnection();

  return (
    <ConnectionContext.Provider
      value={connection}
    >
      {children}
    </ConnectionContext.Provider>
  );
}
