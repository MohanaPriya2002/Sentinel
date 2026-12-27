import { useEffect, useRef } from 'react';

import {
  AlertTriangle,
  X,
  Clock3,
  Server,
  ShieldCheck,
  Activity,
} from 'lucide-react';

import { StatusBadge } from '../ui/StatusBadge';

import {
  formatDuration,
} from '../../utils/formatters';

import type {
  Incident,
} from '../../types/incident.types';

interface IncidentDetailsDialogProps {
  incident: Incident;
  onClose: () => void;
}

export function IncidentDetailsDialog({
  incident,
  onClose,
}: IncidentDetailsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const isResolved =
    incident.status === 'RESOLVED';

  const durationSeconds = incident.resolvedAt
    ? Math.max(
        0,
        Math.round(
          (
            new Date(incident.resolvedAt).getTime() -
            new Date(incident.startedAt).getTime()
          ) / 1000,
        ),
      )
    : null;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="incident-details-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[95vw] max-w-3xl overflow-y-auto rounded-2xl border border-sentinel-border bg-sentinel-surface p-0 text-slate-100 shadow-2xl backdrop:bg-black/70"
    >

      {/* Header */}

      <div className="flex items-start justify-between gap-4 border-b border-sentinel-border p-5">

        <div className="flex items-start gap-3">

          <div className="rounded-xl bg-red-500/10 p-3">
            <AlertTriangle
              size={24}
              className="text-red-400"
            />
          </div>

          <div>
            <h2
              id="incident-details-title"
              className="text-lg font-semibold"
            >
              {incident.title}
            </h2>

            <p className="mt-1 text-sm text-sentinel-muted">
              Incident investigation
            </p>

            <div className="mt-3 flex flex-wrap gap-2">

              <StatusBadge
                label={isResolved ? 'Resolved' : 'Open'}
                variant={isResolved ? 'success' : 'danger'}
                pulse={!isResolved}
              />

              <StatusBadge
                label={`${incident.severity} severity`}
                variant={
                  ['HIGH', 'CRITICAL'].includes(
                    incident.severity,
                  )
                    ? 'danger'
                    : 'warning'
                }
              />

            </div>
          </div>

        </div>

        <button
          type="button"
          aria-label="Close incident details"
          onClick={onClose}
          className="rounded-lg p-2 text-sentinel-muted hover:bg-sentinel-elevated hover:text-white"
        >
          <X size={20} />
        </button>

      </div>

      <div className="space-y-6 p-5">

        {/* Incident summary */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          <div className="rounded-xl border border-sentinel-border bg-sentinel-elevated p-4">

            <div className="flex items-center gap-2 text-xs text-sentinel-muted">
              <Server
                size={16}
                className="text-sentinel-primary"
              />
              Affected service
            </div>

            <p className="mt-3 font-semibold">
              {incident.monitor?.name ??
                'Unknown monitor'}
            </p>

          </div>

          <div className="rounded-xl border border-sentinel-border bg-sentinel-elevated p-4">

            <div className="flex items-center gap-2 text-xs text-sentinel-muted">
              <Clock3
                size={16}
                className="text-sentinel-primary"
              />
              Recovery duration
            </div>

            <p className="mt-3 font-semibold">
              {durationSeconds === null
                ? 'Ongoing'
                : formatDuration(durationSeconds)}
            </p>

          </div>

        </div>

        {/* Description */}

        <section className="rounded-xl border border-sentinel-border p-4">

          <h3 className="font-semibold">
            Incident description
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-sentinel-muted">
            {incident.description ||
              'No additional description recorded.'}
          </p>

        </section>

        {/* Timeline */}

        <section className="rounded-xl border border-sentinel-border p-4">

          <h3 className="font-semibold">
            Incident timeline
          </h3>

          <div className="mt-5 space-y-5">

            <div className="flex items-start gap-4">

              <div className="rounded-full bg-red-500/10 p-2">
                <AlertTriangle
                  size={18}
                  className="text-red-400"
                />
              </div>

              <div>
                <p className="text-sm font-medium">
                  Incident detected
                </p>

                <p className="mt-1 text-xs text-sentinel-muted">
                  {new Date(
                    incident.startedAt,
                  ).toLocaleString()}
                </p>

                <p className="mt-2 text-xs text-sentinel-muted">
                  Sentinel recorded a service disruption.
                </p>
              </div>

            </div>

            <div className="ml-[17px] h-6 border-l border-dashed border-sentinel-border" />

            <div className="flex items-start gap-4">

              <div
                className={`rounded-full p-2 ${
                  isResolved
                    ? 'bg-green-500/10'
                    : 'bg-yellow-500/10'
                }`}
              >
                {isResolved ? (
                  <ShieldCheck
                    size={18}
                    className="text-green-400"
                  />
                ) : (
                  <Activity
                    size={18}
                    className="text-yellow-400"
                  />
                )}
              </div>

              <div>

                <p className="text-sm font-medium">
                  {isResolved
                    ? 'Service recovered'
                    : 'Recovery pending'}
                </p>

                <p className="mt-1 text-xs text-sentinel-muted">
                  {incident.resolvedAt
                    ? new Date(
                        incident.resolvedAt,
                      ).toLocaleString()
                    : 'Monitoring for recovery'}
                </p>

                <p className="mt-2 text-xs text-sentinel-muted">
                  {isResolved
                    ? 'Sentinel recorded the incident resolution.'
                    : 'The incident remains open.'}
                </p>

              </div>

            </div>

          </div>

        </section>

        {/* Identifiers */}

        <section className="rounded-xl border border-sentinel-border p-4">

          <h3 className="font-semibold">
            Incident metadata
          </h3>

          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

            <div>
              <dt className="text-xs text-sentinel-muted">
                Incident ID
              </dt>

              <dd className="mt-1 break-all font-mono text-xs">
                {incident.id}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-sentinel-muted">
                Monitor ID
              </dt>

              <dd className="mt-1 break-all font-mono text-xs">
                {incident.monitorId}
              </dd>
            </div>

          </dl>

        </section>

      </div>

      <div className="flex justify-end border-t border-sentinel-border p-4">

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-sentinel-border px-5 py-2 text-sm font-medium hover:bg-sentinel-elevated"
        >
          Close
        </button>

      </div>

    </dialog>
  );
}
