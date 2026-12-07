import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark } from 'lucide-react';
import type { ToolRecord } from '../../types/tools';
import { getCategoryById } from '../../data/categories';
import { useAppState } from '../../context/AppStateContext';
import { ToolIcon } from './ToolIcon';

export function ToolCard({ tool }: { tool: ToolRecord }) {
  const { isFavorite, toggleFavorite } = useAppState();
  const favorited = isFavorite(tool.id);
  const category = getCategoryById(tool.categoryId);

  const statusLabel =
    tool.status === 'available' ? 'Available' : tool.status === 'beta' ? 'Beta' : 'Coming soon';

  return (
    <article className="group flex flex-col justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 transition-colors duration-150 hover:border-[var(--border-strong)]">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] flex items-center justify-center text-[var(--ink-teal)] shrink-0">
              <ToolIcon name={tool.icon} className="w-4 h-4" />
            </div>
            <div className="text-xs text-[var(--ink-muted)] truncate">
              <span>{category?.name ?? tool.categoryId}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-medium text-[var(--ink-teal)]">{statusLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(tool.id, tool.name)}
            aria-label={favorited ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
            aria-pressed={favorited}
            className={`p-2 rounded-md border transition-colors shrink-0 ${
              favorited
                ? 'border-[var(--accent-primary)]/45 bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-transparent text-[var(--ink-muted)] hover:bg-[var(--surface)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>

        <h3 className="text-[17px] font-semibold text-[var(--ink-primary)] leading-snug mb-1.5">
          <Link
            to={tool.route}
            className="hover:text-[var(--accent-primary)] transition-colors rounded-sm"
          >
            {tool.name}
          </Link>
        </h3>
        <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
          {tool.description}
        </p>
      </div>

      <div className="mt-5 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between">
        <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
          No. {tool.number}
        </span>
        <Link
          to={tool.route}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
        >
          <span>Open tool</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
