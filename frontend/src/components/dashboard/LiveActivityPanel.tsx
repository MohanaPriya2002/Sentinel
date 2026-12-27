import {
  useState,
} from 'react';

import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Radio,
  Trash2,
} from 'lucide-react';

import {
  Panel,
} from '../ui/Panel';

import {
  StatusBadge,
} from '../ui/StatusBadge';

import {
  useLiveActivity,
} from '../../hooks/useLiveActivity';

import {
  useConnection,
} from '../../hooks/useConnection';

import type {
  ActivityKind,
  ActivityTone,
} from '../../types/realtime.types';

const eventIcons = {
  'health-check': Activity,
  'status-change': ArrowRightLeft,
  'incident-created': AlertTriangle,
  'incident-resolved': CheckCircle2,
};

const toneStyles: Record<
  ActivityTone,
  string
> = {
  success:
    'bg-sentinel-success/10 text-sentinel-success',

  warning:
    'bg-sentinel-warning/10 text-sentinel-warning',

  danger:
    'bg-sentinel-danger/10 text-sentinel-danger',

  info:
    'bg-sentinel-info/10 text-sentinel-info',
};

type ActivityFilter =
  | 'all'
  | 'important';

function isImportant(
  kind: ActivityKind,
  tone: ActivityTone,
): boolean {
  return (
    kind !== 'health-check' ||
    tone === 'danger' ||
    tone === 'warning'
  );
}

export function LiveActivityPanel() {
  const {
    events,
    getMonitorName,
    clearEvents,
  } = useLiveActivity();

  const { status } = useConnection();

  const [filter, setFilter] =
    useState<ActivityFilter>('all');

  const isConnected =
    status === 'connected';

  const visibleEvents = events
    .filter(
      (event) =>
        filter === 'all' ||
        isImportant(
          event.kind,
          event.tone,
        ),
    )
    .slice(0, 15);

  return (
    <Panel
      title="Live activity"
      description="Real-time monitoring and incident events"
      icon={Radio}
      action={
        <StatusBadge
          label={
            isConnected
              ? 'Connected'
              : status === 'connecting'
                ? 'Connecting'
                : 'Disconnected'
          }
          variant={
            isConnected
              ? 'success'
              : 'warning'
          }
          pulse={isConnected}
        />
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Activity filter"
          className="flex rounded-lg border border-sentinel-border bg-sentinel-bg p-1"
        >
          {(
            ['all', 'important'] as const
          ).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
              className={`rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                filter === option
                  ? 'bg-sentinel-primary/10 text-sentinel-primary'
                  : 'text-sentinel-muted hover:text-white'
              }`}
            >
              {option === 'all'
                ? 'All events'
                : 'Important'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={clearEvents}
          disabled={events.length === 0}
          className="flex items-center gap-2 rounded-lg border border-sentinel-border px-3 py-2 text-xs text-sentinel-muted transition-colors hover:text-white disabled:opacity-40"
        >
          <Trash2 size={14} />

          Clear
        </button>
      </div>

      {!isConnected && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-relaxed text-amber-400"
        >
          Live connection unavailable.
          Previously received events are retained.
          Events missed while disconnected may
          not appear in this feed.
        </div>
      )}

      {visibleEvents.length === 0 ? (
        <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
          <Radio
            size={38}
            className="text-sentinel-muted/50"
          />

          <p className="text-sm font-medium">
            {filter === 'important'
              ? 'No important events'
              : 'Waiting for monitoring events'}
          </p>

          <p className="text-xs text-sentinel-muted">
            {isConnected
              ? 'New events will appear automatically.'
              : 'Waiting for the real-time connection.'}
          </p>
        </div>
      ) : (
        <div className="max-h-[520px] overflow-y-auto pr-1">
          {visibleEvents.map((event) => {
            const Icon =
              eventIcons[event.kind];

            return (
              <article
                key={event.id}
                className="flex items-start gap-3 border-b border-sentinel-border py-4 last:border-b-0"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    toneStyles[event.tone]
                  }`}
                >
                  <Icon size={17} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {event.title}
                  </p>

                  <p className="mt-1 text-xs text-sentinel-primary">
                    {getMonitorName(
                      event.monitorId,
                    )}
                  </p>

                  <p className="mt-1 break-words text-xs leading-relaxed text-sentinel-muted">
                    {event.description}
                  </p>
                </div>

                <time
                  dateTime={event.timestamp}
                  title={new Date(
                    event.timestamp,
                  ).toLocaleString()}
                  className="shrink-0 text-[11px] text-sentinel-muted"
                >
                  {new Date(
                    event.timestamp,
                  ).toLocaleTimeString(
                    [],
                    {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    },
                  )}
                </time>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sentinel-border pt-4">
        <p className="flex items-center gap-2 text-xs text-sentinel-muted">
          <span
            className={`h-2 w-2 rounded-full ${
              isConnected
                ? 'bg-sentinel-success motion-safe:animate-pulse'
                : 'bg-sentinel-warning'
            }`}
          />

          {isConnected
            ? 'Listening for events'
            : 'Connection interrupted'}
        </p>

        <p className="text-xs text-sentinel-muted">
          {events.length}/50 events retained
        </p>
      </div>
    </Panel>
  );
}