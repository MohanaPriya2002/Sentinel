
import { useLocation } from 'react-router-dom';

import {
  Menu,
  ChevronRight,
} from 'lucide-react';

import {
  navigation,
} from '../../config/navigation';

import {
  useConnection,
} from '../../hooks/useConnection';

import {
  StatusBadge,
} from '../ui/StatusBadge';

interface HeaderProps {
  onMenuClick: () => void;
  mobileOpen: boolean;
}

export function Header({
  onMenuClick,
  mobileOpen,
}: HeaderProps) {
  const location = useLocation();

  const { status } = useConnection();

  const currentPage = navigation.find(
    (item) => item.path === location.pathname,
  );

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-sentinel-border bg-sentinel-bg/95 px-4 backdrop-blur-md sm:px-6">

      <div className="flex min-w-0 items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          aria-expanded={mobileOpen}
          aria-controls="sentinel-sidebar"
          className="rounded-lg border border-sentinel-border p-2 text-sentinel-muted hover:text-sentinel-text lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">

          <span className="hidden text-sentinel-muted sm:inline">
            Workspace
          </span>

          <ChevronRight
            size={15}
            className="hidden text-sentinel-muted sm:block"
          />

          <span className="truncate font-medium">
            {currentPage?.label ?? 'Page not found'}
          </span>

        </div>

      </div>

      <div className="flex shrink-0 items-center gap-3">

        <StatusBadge
          label={
            status === 'connected'
              ? 'Live connection'
              : status === 'connecting'
                ? 'Reconnecting'
                : 'Offline'
          }
          variant={
            status === 'connected'
              ? 'success'
              : status === 'connecting'
                ? 'warning'
                : 'danger'
          }
          pulse={status === 'connected'}
        />

        <div
          title="Sentinel developer workspace"
          className="hidden h-9 w-9 items-center justify-center rounded-full border border-sentinel-primary/20 bg-sentinel-primary/10 text-xs font-semibold text-sentinel-primary sm:flex"
        >
          MP
        </div>

      </div>

    </header>
  );
}
