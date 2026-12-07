import React from 'react';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta('Page Not Found — NotchBook', 'The requested page could not be found on NotchBook.');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-4">
      <p className="text-xs font-mono text-[var(--accent-primary)]">404</p>
      <h1 className="text-3xl font-semibold text-[var(--ink-primary)]">Page not found</h1>
      <p className="text-sm text-[var(--ink-secondary)]">
        The page you requested does not exist or may have moved.
      </p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          to="/"
          className="px-4 py-2 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold"
        >
          Go to Home
        </Link>
        <Link
          to="/tools"
          className="px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)]"
        >
          Browse all 18 tools
        </Link>
      </div>
    </div>
  );
}
