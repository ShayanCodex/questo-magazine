import { useEffect } from 'react';
import { Link, useRouteError } from 'react-router-dom';

const RELOAD_GUARD_KEY = 'questo-stale-reload';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : String(error || '');
  const isStaleAssetError =
    message.includes('<!DOCTYPE') ||
    message.includes("Unexpected token '<'") ||
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('ChunkLoadError') ||
    message.includes('Loading chunk') ||
    message.includes('Loading CSS chunk') ||
    message.includes('Load failed');

  useEffect(() => {
    if (!isStaleAssetError || typeof window === 'undefined') return;
    try {
      const alreadyReloaded = sessionStorage.getItem(RELOAD_GUARD_KEY);
      if (!alreadyReloaded) {
        sessionStorage.setItem(RELOAD_GUARD_KEY, '1');
        window.location.reload();
      }
    } catch {
      // Ignore storage errors
    }
  }, [isStaleAssetError]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 py-16 text-center space-y-6 font-sans">
      <span className="text-xs font-semibold uppercase tracking-widest text-editorial-muted">
        {isStaleAssetError ? 'New Update Available' : 'Page Unavailable'}
      </span>
      <h1 className="font-display font-bold text-3xl sm:text-4xl text-editorial-text">
        {isStaleAssetError ? 'Refreshing to the latest edition' : 'Something went wrong'}
      </h1>
      <p className="font-serif text-sm sm:text-base text-editorial-muted max-w-md">
        {isStaleAssetError
          ? 'A newer version of Questo was just published. Reload to load the latest articles and layout.'
          : 'We could not load this page right now. Please try refreshing or return to the homepage.'}
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 rounded-full bg-editorial-text text-editorial-bg text-xs font-semibold uppercase tracking-wider cursor-pointer hover:opacity-90"
        >
          Reload Page
        </button>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-full border border-editorial-border text-editorial-text text-xs font-semibold uppercase tracking-wider hover:border-editorial-text"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
