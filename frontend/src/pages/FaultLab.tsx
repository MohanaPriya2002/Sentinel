import { useState } from 'react';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  FlaskConical,
  Server,
  ShieldCheck,
  Clock3,
  AlertTriangle,
  RotateCcw,
  RefreshCw,
  Activity,
  CheckCircle2,
  XCircle,
  Info,
  X,
} from 'lucide-react';

import { PageHeader } from '../components/ui/PageHeader';
import { Panel } from '../components/ui/Panel';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MetricCard } from '../components/ui/MetricCard';

import {
  getFaultServices,
  updateFaultMode,
  restoreAllServices,
} from '../api/fault.api';

import {
  FAULT_SERVICE_NAMES,
} from '../types/fault.types';

import type {
  FaultMode,
  FaultService,
  FaultTargetKey,
} from '../types/fault.types';

const faultQueryKey = [
  'fault-lab',
  'services',
] as const;

const modeOptions = [
  {
    mode: 'NORMAL' as const,
    label: 'Normal',
    description: 'Healthy response',
    icon: ShieldCheck,
    activeClass:
      'border-green-500/50 bg-green-500/10 text-green-400',
    inactiveClass:
      'border-sentinel-border text-sentinel-muted hover:border-green-500/40 hover:text-green-400',
  },
  {
    mode: 'SLOW' as const,
    label: 'Slow',
    description: '2.5 second delay',
    icon: Clock3,
    activeClass:
      'border-yellow-500/50 bg-yellow-500/10 text-yellow-400',
    inactiveClass:
      'border-sentinel-border text-sentinel-muted hover:border-yellow-500/40 hover:text-yellow-400',
  },
  {
    mode: 'DOWN' as const,
    label: 'Down',
    description: 'HTTP 503 failure',
    icon: XCircle,
    activeClass:
      'border-red-500/50 bg-red-500/10 text-red-400',
    inactiveClass:
      'border-sentinel-border text-sentinel-muted hover:border-red-500/40 hover:text-red-400',
  },
];

function FaultModeBadge({
  mode,
}: {
  mode: FaultMode;
}) {
  return (
    <StatusBadge
      label={mode}
      variant={
        mode === 'NORMAL'
          ? 'success'
          : mode === 'SLOW'
            ? 'warning'
            : 'danger'
      }
      pulse={mode === 'DOWN'}
    />
  );
}

interface FaultServiceCardProps {
  service: FaultService;
  disabled: boolean;
  pending: boolean;
  onChange: (
    targetKey: FaultTargetKey,
    mode: FaultMode,
  ) => void;
}

function FaultServiceCard({
  service,
  disabled,
  pending,
  onChange,
}: FaultServiceCardProps) {
  return (
    <div className="rounded-xl border border-sentinel-border bg-sentinel-elevated/40 p-5">

      {/* Service header */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-sentinel-primary/10 p-3">
            <Server
              size={23}
              className="text-sentinel-primary"
            />
          </div>

          <div>

            <h3 className="font-semibold">
              {FAULT_SERVICE_NAMES[service.targetKey]}
            </h3>

            <p className="mt-1 text-xs text-sentinel-muted">
              Target: {service.targetKey}
            </p>

          </div>

        </div>

        {pending ? (
          <StatusBadge
            label="Updating"
            variant="info"
            pulse
          />
        ) : (
          <FaultModeBadge mode={service.mode} />
        )}

      </div>

      {/* Current simulation behaviour */}

      <div className="my-5 rounded-lg border border-sentinel-border bg-sentinel-surface p-4">

        <p className="text-xs text-sentinel-muted">
          Current simulated behaviour
        </p>

        <p className="mt-2 text-sm font-medium">

          {service.mode === 'NORMAL'
            ? 'HTTP 200 · 50–199 ms artificial delay'
            : service.mode === 'SLOW'
              ? 'HTTP 200 · 2,500 ms artificial delay'
              : 'HTTP 503 · Service unavailable'}

        </p>

      </div>

      {/* Mode controls */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        {modeOptions.map((option) => {
          const Icon = option.icon;

          const isSelected =
            service.mode === option.mode;

          return (
            <button
              key={option.mode}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled || isSelected}
              onClick={() =>
                onChange(
                  service.targetKey,
                  option.mode,
                )
              }
              className={`flex min-h-[105px] flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center transition-colors ${
                isSelected
                  ? option.activeClass
                  : option.inactiveClass
              } ${
                disabled && !isSelected
                  ? 'cursor-not-allowed opacity-50'
                  : ''
              }`}
            >

              <Icon size={23} />

              <span className="text-sm font-semibold">
                {option.label}
              </span>

              <span className="text-xs opacity-75">
                {option.description}
              </span>

            </button>
          );
        })}

      </div>

      <p className="mt-4 text-xs leading-relaxed text-sentinel-muted">
        Mode changes take effect immediately.
        Observed monitor status updates after
        the next scheduled health check.
      </p>

    </div>
  );
}

export default function FaultLab() {
  const queryClient = useQueryClient();

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const servicesQuery = useQuery({
    queryKey: faultQueryKey,

    queryFn: ({ signal }) =>
      getFaultServices(signal),

    staleTime: 3000,
    refetchInterval: 5000,
    retry: 1,
  });

  const services = servicesQuery.data ?? [];

  const updateMutation = useMutation({
    mutationFn: ({
      targetKey,
      mode,
    }: {
      targetKey: FaultTargetKey;
      mode: FaultMode;
    }) =>
      updateFaultMode(targetKey, mode),

    retry: false,

    onSuccess: (updatedService) => {
      queryClient.setQueryData<FaultService[]>(
        faultQueryKey,
        (previous) =>
          previous?.map((service) =>
            service.targetKey ===
            updatedService.targetKey
              ? {
                  ...service,
                  mode: updatedService.mode,
                }
              : service,
          ),
      );

      setFeedback({
        type: 'success',
        message: `${
          FAULT_SERVICE_NAMES[updatedService.targetKey]
        } switched to ${updatedService.mode} mode.`,
      });
    },

    onError: (error) => {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to update simulation mode.',
      });
    },

    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: faultQueryKey,
      }),
  });

  const restoreMutation = useMutation({
    mutationFn: () =>
      restoreAllServices(services),

    retry: false,

    onSuccess: () => {
      setFeedback({
        type: 'success',
        message:
          'All simulated services restored to NORMAL mode.',
      });
    },

    onError: (error) => {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to restore all services.',
      });
    },

    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: faultQueryKey,
      }),
  });

  const isMutating =
    updateMutation.isPending ||
    restoreMutation.isPending;

  const controlsDisabled =
    isMutating || servicesQuery.isError;

  const normalCount = services.filter(
    (service) => service.mode === 'NORMAL',
  ).length;

  const slowCount = services.filter(
    (service) => service.mode === 'SLOW',
  ).length;

  const downCount = services.filter(
    (service) => service.mode === 'DOWN',
  ).length;

  function handleModeChange(
    targetKey: FaultTargetKey,
    mode: FaultMode,
  ) {
    setFeedback(null);

    updateMutation.mutate({
      targetKey,
      mode,
    });
  }

  function handleRestoreAll() {
    setFeedback(null);
    restoreMutation.mutate();
  }

  return (
    <div>

      <PageHeader
        eyebrow="Simulation environment"
        title="Fault Lab"
        description="Inject controlled service failures and observe how Sentinel detects, tracks and resolves incidents."
        action={
          <div className="flex flex-wrap items-center gap-3">

            <StatusBadge
              label="Simulation environment"
              variant="warning"
            />

            <button
              type="button"
              disabled={
                controlsDisabled ||
                services.length === 0 ||
                normalCount === services.length
              }
              onClick={handleRestoreAll}
              className="inline-flex items-center gap-2 rounded-lg border border-sentinel-primary/30 bg-sentinel-primary/10 px-4 py-2.5 text-sm font-medium text-sentinel-primary hover:bg-sentinel-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <RotateCcw
                size={16}
                className={
                  restoreMutation.isPending
                    ? 'motion-safe:animate-spin'
                    : ''
                }
              />

              {restoreMutation.isPending
                ? 'Restoring...'
                : 'Restore all services'}

            </button>

          </div>
        }
      />

      <div className="space-y-6">

        {/* Simulation notice */}

        <div className="flex items-start gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">

          <AlertTriangle
            size={21}
            className="mt-0.5 shrink-0 text-yellow-400"
          />

          <div>

            <h3 className="text-sm font-semibold text-yellow-400">
              Controlled fault injection
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-sentinel-muted">
              These controls affect Sentinel's simulated
              services only. Fault injection generates
              real monitoring records and may trigger
              automated incidents in the local environment.
            </p>

          </div>

        </div>

        {/* Summary metrics */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <MetricCard
            label="Simulation targets"
            value={servicesQuery.data
              ? services.length
              : '—'}
            description="Available fault injection targets"
            icon={FlaskConical}
            loading={servicesQuery.isPending}
          />

          <MetricCard
            label="Normal mode"
            value={servicesQuery.data
              ? normalCount
              : '—'}
            description="Healthy simulated responses"
            icon={ShieldCheck}
            loading={servicesQuery.isPending}
          />

          <MetricCard
            label="Slow mode"
            value={servicesQuery.data
              ? slowCount
              : '—'}
            description="Artificial latency enabled"
            icon={Clock3}
            loading={servicesQuery.isPending}
          />

          <MetricCard
            label="Down mode"
            value={servicesQuery.data
              ? downCount
              : '—'}
            description="Simulated service outages"
            icon={AlertTriangle}
            loading={servicesQuery.isPending}
          />

        </div>

        {/* Mutation feedback */}

        {feedback && (
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
              feedback.type === 'success'
                ? 'border-green-500/20 bg-green-500/5 text-green-400'
                : 'border-red-500/20 bg-red-500/5 text-red-400'
            }`}
          >

            <div className="flex items-center gap-3">

              {feedback.type === 'success' ? (
                <CheckCircle2
                  size={20}
                  className="shrink-0"
                />
              ) : (
                <AlertTriangle
                  size={20}
                  className="shrink-0"
                />
              )}

              <p className="text-sm">
                {feedback.message}
              </p>

            </div>

            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setFeedback(null)}
              className="rounded-lg p-1 hover:bg-white/5"
            >
              <X size={17} />
            </button>

          </div>
        )}

        {/* Query error */}

        {servicesQuery.isError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4"
          >

            <div>

              <p className="text-sm font-medium text-red-400">
                Fault Lab unavailable
              </p>

              <p className="mt-1 text-xs text-sentinel-muted">
                Check the backend connection and retry.
                Controls are disabled until data is refreshed.
              </p>

            </div>

            <button
              type="button"
              disabled={servicesQuery.isFetching}
              onClick={() =>
                void servicesQuery.refetch()
              }
              className="rounded-lg border border-sentinel-border px-3 py-2 text-xs disabled:opacity-50"
            >
              Retry
            </button>

          </div>
        )}

        {/* Service controls */}

        <Panel
          title="Service simulation controls"
          description="Select a fault mode for each simulated microservice."
          icon={FlaskConical}
          action={
            <button
              type="button"
              disabled={
                servicesQuery.isFetching ||
                isMutating
              }
              onClick={() =>
                void servicesQuery.refetch()
              }
              className="inline-flex items-center gap-2 rounded-lg border border-sentinel-border px-3 py-2 text-xs hover:bg-sentinel-elevated disabled:opacity-50"
            >

              <RefreshCw
                size={15}
                className={
                  servicesQuery.isFetching
                    ? 'motion-safe:animate-spin'
                    : ''
                }
              />

              Refresh

            </button>
          }
        >

          {servicesQuery.isPending ? (

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-72 animate-pulse rounded-xl bg-sentinel-elevated"
                />
              ))}

            </div>

          ) : services.length === 0 ? (

            <p className="py-16 text-center text-sm text-sentinel-muted">
              No simulation targets available.
            </p>

          ) : (

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

              {services.map((service) => (
                <FaultServiceCard
                  key={service.targetKey}
                  service={service}
                  disabled={controlsDisabled}
                  pending={
                    restoreMutation.isPending ||
                    (
                      updateMutation.isPending &&
                      updateMutation.variables?.targetKey ===
                        service.targetKey
                    )
                  }
                  onChange={handleModeChange}
                />
              ))}

            </div>

          )}

        </Panel>

        {/* Demonstration guide */}

        <Panel
          title="Incident simulation workflow"
          description="Observe the complete automated reliability lifecycle."
          icon={Activity}
        >

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

            {[
              {
                step: '01',
                title: 'Inject a fault',
                description:
                  'Switch a simulated service to SLOW or DOWN.',
                icon: FlaskConical,
              },
              {
                step: '02',
                title: 'Detect disruption',
                description:
                  'The Python worker records degraded or failed health checks.',
                icon: Activity,
              },
              {
                step: '03',
                title: 'Track incident',
                description:
                  'Three consecutive DOWN checks trigger an automated incident.',
                icon: AlertTriangle,
              },
              {
                step: '04',
                title: 'Confirm recovery',
                description:
                  'Restore NORMAL mode. Two consecutive UP checks resolve the incident.',
                icon: ShieldCheck,
              },
            ].map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.step}
                  className="rounded-xl border border-sentinel-border bg-sentinel-elevated/40 p-4"
                >

                  <div className="flex items-center justify-between">

                    <Icon
                      size={22}
                      className="text-sentinel-primary"
                    />

                    <span className="font-mono text-xs text-sentinel-muted">
                      STEP {step.step}
                    </span>

                  </div>

                  <h3 className="mt-4 text-sm font-semibold">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-sentinel-muted">
                    {step.description}
                  </p>

                </div>
              );
            })}

          </div>

        </Panel>

        {/* Technical information */}

        <div className="flex items-start gap-3 rounded-xl border border-sentinel-border bg-sentinel-surface p-5">

          <Info
            size={20}
            className="mt-0.5 shrink-0 text-sentinel-primary"
          />

          <div>

            <h3 className="text-sm font-semibold">
              Simulation behaviour
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-sentinel-muted">
              Fault modes are maintained in backend memory
              and reset to NORMAL when the backend restarts.
              Monitoring records and incident history remain
              stored in PostgreSQL. Simulation mode represents
              the configured fault, not the latest observed
              service health status.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}
