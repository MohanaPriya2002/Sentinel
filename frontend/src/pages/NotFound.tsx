
import { Link } from 'react-router-dom';

import {
  Compass,
  ArrowLeft,
} from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">

      <div className="mb-6 rounded-2xl border border-sentinel-primary/20 bg-sentinel-primary/10 p-6">

        <Compass
          size={48}
          className="text-sentinel-primary"
        />

      </div>

      <p className="text-6xl font-bold text-sentinel-primary">
        404
      </p>

      <h1 className="mt-4 text-2xl font-semibold">
        Page not found
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-sentinel-muted">
        The requested workspace does not exist
        or may have been moved.
      </p>

      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 rounded-lg bg-sentinel-primary px-5 py-3 text-sm font-semibold text-sentinel-bg transition-opacity hover:opacity-90"
      >
        <ArrowLeft size={17} />

        Return to overview
      </Link>

    </div>
  );
}
