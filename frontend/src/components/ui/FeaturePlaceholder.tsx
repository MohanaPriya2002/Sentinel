
import type { LucideIcon } from 'lucide-react';

import { PageHeader } from './PageHeader';
import { Panel } from './Panel';

interface FeaturePlaceholderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  phase: string;
  features: string[];
}

export function FeaturePlaceholder({
  title,
  description,
  icon: Icon,
  phase,
  features,
}: FeaturePlaceholderProps) {
  return (
    <>
      <PageHeader
        eyebrow="Sentinel workspace"
        title={title}
        description={description}
      />

      <Panel title={`${title} workspace`}>

        <div className="mx-auto flex max-w-xl flex-col items-center py-12 text-center">

          <div className="mb-5 rounded-2xl border border-sentinel-primary/20 bg-sentinel-primary/10 p-5">
            <Icon
              size={36}
              className="text-sentinel-primary"
            />
          </div>

          <h2 className="text-xl font-semibold">
            Integration pending
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-sentinel-muted">
            This workspace is prepared for its
            backend integration in {phase}.
          </p>

          <div className="mt-7 w-full rounded-lg border border-sentinel-border bg-sentinel-bg p-5 text-left">

            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-sentinel-muted">
              Planned capabilities
            </p>

            <ul className="space-y-3">
              {features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sentinel-primary" />

                  {feature}
                </li>
              ))}
            </ul>

          </div>

        </div>

      </Panel>
    </>
  );
}
