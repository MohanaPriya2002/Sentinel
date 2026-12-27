import { useEffect, useState } from 'react';

import { useServiceHealth } from './useServiceHealth';

export type WorkerActivityStatus =
  | 'active'
  | 'stale'
  | 'idle'
  | 'unknown';

export function useWorkerActivity() {
  const {
    services,
    isLoading,
    isFetching,
    monitorsError,
  } = useServiceHealth();

  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const activeServices = services.filter(
    (service) => service.monitor.isActive,
  );

  const pausedCount =
    services.length - activeServices.length;

  const serviceActivity = activeServices.map(
    (service) => {
      const latestTimestamp = service.checks.reduce(
        (latest, check) => {
          const timestamp = Date.parse(check.checkedAt);

          return Number.isFinite(timestamp)
            ? Math.max(latest, timestamp)
            : latest;
        },
        0,
      );

      const staleThreshold =
        service.monitor.intervalSeconds * 3000 +
        service.monitor.timeoutMs;

      const unavailable =
        service.isLoading || service.hasError;

      const isRecent =
        !unavailable &&
        latestTimestamp > 0 &&
        now - latestTimestamp <= staleThreshold;

      return {
        monitorId: service.monitor.id,
        name: service.monitor.name,
        latestTimestamp,
        unavailable,
        isRecent,
      };
    },
  );

  const recentCount = serviceActivity.filter(
    (service) => service.isRecent,
  ).length;

  const unknownCount = serviceActivity.filter(
    (service) => service.unavailable,
  ).length;

  const staleCount = serviceActivity.filter(
    (service) =>
      !service.unavailable && !service.isRecent,
  ).length;

  const latestTimestamp = Math.max(
    0,
    ...serviceActivity
      .filter((service) => !service.unavailable)
      .map((service) => service.latestTimestamp),
  );

  let status: WorkerActivityStatus = 'unknown';

  if (isLoading || monitorsError) {
    status = 'unknown';
  } else if (activeServices.length === 0) {
    status = 'idle';
  } else if (staleCount > 0) {
    status = 'stale';
  } else if (unknownCount > 0) {
    status = 'unknown';
  } else if (recentCount === activeServices.length) {
    status = 'active';
  }

  return {
    status,
    isLoading,
    isFetching,
    totalCount: services.length,
    activeCount: activeServices.length,
    pausedCount,
    recentCount,
    staleCount,
    unknownCount,

    lastCheckedAt:
      latestTimestamp > 0
        ? new Date(latestTimestamp).toISOString()
        : null,

    secondsSinceLastCheck:
      latestTimestamp > 0
        ? Math.max(
            0,
            Math.floor((now - latestTimestamp) / 1000),
          )
        : null,
  };
}
