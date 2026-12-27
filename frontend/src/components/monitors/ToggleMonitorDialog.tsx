
import { useEffect, useRef } from 'react';

import {
  Pause,
  Play,
  X,
  LoaderCircle,
} from 'lucide-react';

import type {
  Monitor,
} from '../../types/monitor.types';

interface ToggleMonitorDialogProps {
  monitor: Monitor;
  isPending: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function ToggleMonitorDialog({
  monitor,
  isPending,
  error,
  onClose,
  onConfirm,
}: ToggleMonitorDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const isPausing = monitor.isActive;

  const action = isPausing ? 'Pause' : 'Resume';

  const ActionIcon = isPausing ? Pause : Play;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="toggle-monitor-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!isPending) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-sentinel-border bg-sentinel-surface p-0 text-slate-100 shadow-2xl backdrop:bg-black/70"
    >
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${
              isPausing
                ? 'bg-yellow-500/10 text-yellow-400'
                : 'bg-green-500/10 text-green-400'
            }`}
          >
            <ActionIcon size={24} />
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

        <h2
          id="toggle-monitor-title"
          className="mt-5 text-lg font-semibold"
        >
          {action} monitoring?
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-sentinel-muted">
          {isPausing ? (
            <>
              Sentinel will stop accepting new health checks
              for{' '}
              <strong className="text-slate-100">
                {monitor.name}
              </strong>
              . Existing health checks and incident history
              will be preserved.
            </>
          ) : (
            <>
              Sentinel will resume monitoring{' '}
              <strong className="text-slate-100">
                {monitor.name}
              </strong>
              . Service health will update as new checks
              are received.
            </>
          )}
        </p>

        <div className="mt-4 rounded-lg border border-sentinel-border bg-sentinel-elevated p-3 text-xs leading-relaxed text-sentinel-muted">
          {isPausing
            ? 'Pausing monitoring does not stop the underlying service or automatically resolve existing incidents.'
            : 'The monitoring agent must be running for new health checks to appear.'}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
          >
            {error}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-sentinel-border p-6">
        <button
          type="button"
          autoFocus
          disabled={isPending}
          onClick={onClose}
          className="rounded-lg border border-sentinel-border px-4 py-2.5 text-sm disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={onConfirm}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50 ${
            isPausing
              ? 'bg-yellow-400'
              : 'bg-green-400'
          }`}
        >
          {isPending ? (
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
          ) : (
            <ActionIcon size={16} />
          )}

          {isPending
            ? 'Updating...'
            : `${action} monitor`}
        </button>
      </div>
    </dialog>
  );
}
