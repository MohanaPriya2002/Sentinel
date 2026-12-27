
import { NavLink } from 'react-router-dom';

import {
  ShieldCheck,
  X,
  Radio,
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

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export function Sidebar({
  mobileOpen,
  onClose,
}: SidebarProps) {
  const { status } = useConnection();

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        id="sentinel-sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 flex-col border-r border-sentinel-border bg-sentinel-bg lg:flex ${
          mobileOpen ? 'flex' : 'hidden'
        }`}
      >
        {/* Branding */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-sentinel-border px-5">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-sentinel-primary/10 p-2.5">
              <ShieldCheck
                size={25}
                className="text-sentinel-primary"
              />
            </div>

            <div>
              <p className="text-lg font-bold tracking-widest">
                SENTINEL
              </p>

              <p className="text-[10px] tracking-wide text-sentinel-muted">
                RELIABILITY PLATFORM
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-md p-1 text-sentinel-muted hover:text-sentinel-text lg:hidden"
          >
            <X size={20} />
          </button>

        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="flex-1 overflow-y-auto px-3 py-7"
        >
          <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-widest text-sentinel-muted">
            Workspace
          </p>

          <div className="space-y-1">

            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-lg border px-3 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-sentinel-primary/15 bg-sentinel-primary/10 text-sentinel-primary'
                        : 'border-transparent text-sentinel-muted hover:bg-sentinel-elevated hover:text-sentinel-text'
                    }`
                  }
                >
                  <Icon
                    size={19}
                    className="shrink-0"
                    aria-hidden="true"
                  />

                  <span className="flex-1">
                    {item.label}
                  </span>

                </NavLink>
              );
            })}

          </div>
        </nav>

        {/* Connection status */}
        <div className="border-t border-sentinel-border p-4">

          <div className="rounded-lg border border-sentinel-border bg-sentinel-surface p-3">

            <div className="mb-3 flex items-center gap-2">

              <Radio
                size={15}
                className="text-sentinel-primary"
              />

              <p className="text-xs font-medium">
                Real-time gateway
              </p>

            </div>

            <StatusBadge
              label={
                status === 'connected'
                  ? 'Connected'
                  : status === 'connecting'
                    ? 'Connecting'
                    : 'Disconnected'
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

          </div>

          <div className="mt-4 flex items-center justify-between text-[11px] text-sentinel-muted">

            <span>Sentinel</span>
            <span>v1.0.0</span>

          </div>

        </div>

      </aside>
    </>
  );
}
