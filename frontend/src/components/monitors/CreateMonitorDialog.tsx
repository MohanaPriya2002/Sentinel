
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import {
  Plus,
  X,
  AlertTriangle,
  LoaderCircle,
} from 'lucide-react';

import {
  MONITOR_TARGETS,
  MONITOR_LIMITS,
} from '../../types/monitor.types';

import type {
  Monitor,
  MonitorTargetKey,
  CreateMonitorPayload,
} from '../../types/monitor.types';

interface CreateMonitorDialogProps {
  monitors: Monitor[];
  isPending: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: CreateMonitorPayload) => void;
}

export function CreateMonitorDialog({
  monitors,
  isPending,
  error,
  onClose,
  onSubmit,
}: CreateMonitorDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const availableTargets = MONITOR_TARGETS.filter(
    (target) =>
      !monitors.some(
        (monitor) => monitor.targetKey === target.value,
      ),
  );

  const [targetKey, setTargetKey] = useState<
    MonitorTargetKey | ''
  >(availableTargets[0]?.value ?? '');

  const [name, setName] = useState(
    availableTargets[0]?.label ?? '',
  );

  const [interval, setInterval] = useState<string>(
    String(MONITOR_LIMITS.interval.default),
  );

  const [timeout, setTimeoutValue] = useState<string>(
    String(MONITOR_LIMITS.timeout.default),
  );

  const [validationError, setValidationError] =
    useState<string | null>(null);

  const noAvailableTargets =
    availableTargets.length === 0;

  const inputClass =
    'w-full rounded-lg border border-sentinel-border ' +
    'bg-sentinel-elevated px-3 py-3 text-sm ' +
    'outline-none focus:border-sentinel-primary ' +
    'disabled:opacity-50';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setValidationError(null);

    const intervalSeconds = Number(interval);
    const timeoutMs = Number(timeout);

    if (
      !targetKey ||
      !availableTargets.some(
        (target) => target.value === targetKey,
      )
    ) {
      setValidationError(
        'Select an available service target.',
      );
      return;
    }

    if (
      !name.trim() ||
      name.trim().length > MONITOR_LIMITS.nameMaxLength
    ) {
      setValidationError(
        'Enter a valid monitor name.',
      );
      return;
    }

    if (
      !Number.isInteger(intervalSeconds) ||
      intervalSeconds < MONITOR_LIMITS.interval.min ||
      intervalSeconds > MONITOR_LIMITS.interval.max
    ) {
      setValidationError(
        'Interval must be between 10 and 3600 seconds.',
      );
      return;
    }

    if (
      !Number.isInteger(timeoutMs) ||
      timeoutMs < MONITOR_LIMITS.timeout.min ||
      timeoutMs > MONITOR_LIMITS.timeout.max
    ) {
      setValidationError(
        'Timeout must be between 1000 and 30000 ms.',
      );
      return;
    }

    onSubmit({
      name: name.trim(),
      targetKey,
      intervalSeconds,
      timeoutMs,
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="create-monitor-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!isPending) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-sentinel-border bg-sentinel-surface p-0 text-slate-100 shadow-2xl backdrop:bg-black/70"
    >
      <div className="flex items-start justify-between border-b border-sentinel-border p-6">
        <div>
          <h2
            id="create-monitor-title"
            className="text-lg font-semibold"
          >
            Create monitor
          </h2>

          <p className="mt-1 text-sm text-sentinel-muted">
            Configure a new service health monitor.
          </p>
        </div>

        <button
          type="button"
          aria-label="Close dialog"
          disabled={isPending}
          onClick={onClose}
          className="rounded-lg p-2 text-sentinel-muted hover:bg-sentinel-elevated disabled:opacity-50"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-5 p-6">
          {noAvailableTargets && (
            <div className="flex gap-3 rounded-lg border border-sentinel-warning/20 bg-sentinel-warning/5 p-4">
              <AlertTriangle
                size={20}
                className="shrink-0 text-sentinel-warning"
              />

              <div>
                <p className="text-sm font-medium text-sentinel-warning">
                  All service targets are registered
                </p>

                <p className="mt-1 text-xs leading-relaxed text-sentinel-muted">
                  Sentinel currently supports Authentication,
                  Payment and Notification services.
                  No additional targets are available.
                </p>
              </div>
            </div>
          )}

          <fieldset
            disabled={isPending || noAvailableTargets}
            className="space-y-5 disabled:opacity-60"
          >
            <label className="block space-y-2">
              <span className="text-sm font-medium">
                Service target
              </span>

              <select
                required
                value={targetKey}
                className={inputClass}
                onChange={(event) => {
                  const value = event.target.value;

                  const target = availableTargets.find(
                    (item) => item.value === value,
                  );

                  setTargetKey(target?.value ?? '');
                  setName(target?.label ?? '');
                }}
              >
                <option value="">
                  Select a service
                </option>

                {availableTargets.map((target) => (
                  <option
                    key={target.value}
                    value={target.value}
                  >
                    {target.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">
                Monitor name
              </span>

              <input
                required
                value={name}
                maxLength={MONITOR_LIMITS.nameMaxLength}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Service name"
                className={inputClass}
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-sm font-medium">
                  Check interval (seconds)
                </span>

                <input
                  required
                  type="number"
                  min={MONITOR_LIMITS.interval.min}
                  max={MONITOR_LIMITS.interval.max}
                  step={1}
                  value={interval}
                  onChange={(event) =>
                    setInterval(event.target.value)
                  }
                  className={inputClass}
                />

                <span className="text-xs text-sentinel-muted">
                  10–3600 seconds
                </span>
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium">
                  Timeout (ms)
                </span>

                <input
                  required
                  type="number"
                  min={MONITOR_LIMITS.timeout.min}
                  max={MONITOR_LIMITS.timeout.max}
                  step={1}
                  value={timeout}
                  onChange={(event) =>
                    setTimeoutValue(event.target.value)
                  }
                  className={inputClass}
                />

                <span className="text-xs text-sentinel-muted">
                  1000–30000 ms
                </span>
              </label>
            </div>
          </fieldset>

          {(validationError || error) && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
            >
              {validationError || error}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-sentinel-border p-6">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="rounded-lg border border-sentinel-border px-4 py-2.5 text-sm disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isPending || noAvailableTargets}
            className="inline-flex items-center gap-2 rounded-lg bg-sentinel-primary px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isPending ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <Plus size={16} />
            )}

            {isPending ? 'Creating...' : 'Create monitor'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
