import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { getToolById } from '../data/toolRegistry';
import { useAppState } from '../context/AppStateContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ToolCard } from '../components/shared/ToolCard';

export function FavoritesPage() {
  useDocumentMeta(
    'Favorites & Recently Used — NotchBook',
    'Return to your saved favorite student tools and revisit recently opened utilities stored locally on your device.'
  );

  const { favorites, recents, clearRecents } = useAppState();
  const [confirmClear, setConfirmClear] = useState(false);

  const favoriteTools = favorites
    .map((id) => getToolById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const recentTools = recents
    .map((entry) => {
      const tool = getToolById(entry.toolId);
      return tool ? { tool, visitedAt: entry.visitedAt } : null;
    })
    .filter((item): item is { tool: NonNullable<ReturnType<typeof getToolById>>; visitedAt: number } => Boolean(item));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-14">
      {/* Favorites Section */}
      <section className="space-y-5">
        <div className="border-b border-[var(--border-hairline)] pb-5">
          <h1 className="text-3xl font-semibold text-[var(--ink-primary)] tracking-tight">
            Favorites &amp; Recent Tools
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
            Saved locally on this browser and device (not synced across devices).
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            Saved Favorites ({favoriteTools.length})
          </h2>

          {favoriteTools.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center space-y-3">
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                No favorite tools saved yet
              </p>
              <p className="text-xs text-[var(--ink-muted)]">
                Click the bookmark icon on any tool card or tool page to pin it here.
              </p>
              <Link
                to="/tools"
                className="inline-block px-4 py-2 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-xs font-semibold"
              >
                Browse all 18 tools
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {favoriteTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Used Section */}
      <section className="space-y-4 pt-8 border-t border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
              Recently Used ({recentTools.length}/20)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Updated automatically when you open a tool, ordered newest first.
            </p>
          </div>

          {recentTools.length > 0 && (
            <div>
              {confirmClear ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[var(--ink-secondary)]">Clear recent history?</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearRecents();
                      setConfirmClear(false);
                    }}
                    className="px-2.5 py-1 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-medium"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2.5 py-1 rounded border border-[var(--border-hairline)] text-[var(--ink-primary)]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border-hairline)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--status-error-ink)] hover:border-[var(--status-error-border)] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear recent history</span>
                </button>
              )}
            </div>
          )}
        </div>

        {recentTools.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
            <p className="text-sm font-medium text-[var(--ink-primary)]">No recent tool visits yet</p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Tools you open will appear here for quick return access.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentTools.map(({ tool }) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
