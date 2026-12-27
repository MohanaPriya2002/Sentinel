
import {
  useEffect,
  useState,
} from 'react';

import { Outlet } from 'react-router-dom';

import { Sidebar } from './Sidebar';
import { Header } from './Header';

export function AppLayout() {
  const [mobileOpen, setMobileOpen] =
    useState(false);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown,
      );
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-sentinel-bg">

      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex min-h-screen min-w-0 flex-col lg:ml-64">

        <Header
          mobileOpen={mobileOpen}
          onMenuClick={() =>
            setMobileOpen(true)
          }
        />

        <main
          id="main-content"
          className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6 xl:p-8"
        >
          <Outlet />
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-sentinel-border px-6 py-4 text-xs text-sentinel-muted">

          <span>
            Sentinel · Service Reliability Platform
          </span>

          <span>
            Built by Lakshmi Mohana Priya Maddula
          </span>

        </footer>

      </div>

    </div>
  );
}
