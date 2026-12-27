
import type { ReactNode } from 'react';

import type { LucideIcon } from 'lucide-react';

interface PanelProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Panel({
  title,
  description,
  icon: Icon,
  action,
  children,
  className = '',
}: PanelProps) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-sentinel-border bg-sentinel-surface ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sentinel-border px-5 py-4">

        <div className="flex items-start gap-3">

          {Icon && (
            <Icon
              size={19}
              className="mt-0.5 shrink-0 text-sentinel-primary"
              aria-hidden="true"
            />
          )}

          <div>
            <h2 className="font-semibold">
              {title}
            </h2>

            {description && (
              <p className="mt-1 text-xs leading-relaxed text-sentinel-muted">
                {description}
              </p>
            )}
          </div>

        </div>

        {action}

      </div>

      <div className="p-5">
        {children}
      </div>

    </section>
  );
}
