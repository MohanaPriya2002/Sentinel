
export interface DatabaseHealth {
  status: 'connected' | 'disconnected';
  latencyMs?: number;
}

export interface ApiHealth {
  service: string;
  status: 'healthy' | 'unhealthy';
  version?: string;
  timestamp: string;
  uptime?: number;
  database: DatabaseHealth;
}
