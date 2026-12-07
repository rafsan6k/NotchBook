import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, ChevronRight, Lock, ShieldCheck } from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { getRelatedTools, getToolBySlug } from '../data/toolRegistry';
import { useAppState } from '../context/AppStateContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ErrorBoundary } from '../components/shared/ErrorBoundary';
import { ToolIcon } from '../components/shared/ToolIcon';
import { ToolCard } from '../components/shared/ToolCard';
import { ToolWorkspaceResolver } from '../features/ToolWorkspaceResolver';

export function ToolDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = slug ? getToolBySlug(slug) : undefined;
  const category = tool ? getCategoryById(tool.categoryId) : undefined;
  const { isFavorite, toggleFavorite, recordToolVisit } = useAppState();

  useDocumentMeta(
    tool ? `${tool.name} — NotchBook` : 'Tool Not Found — NotchBook',
    tool
      ? tool.longDescription
      : 'The requested student tool route could not be found. Browse all 18 tools on NotchBook.'
  );

  useEffect(() => {
    if (tool) {
      recordToolVisit(tool.id);
    }
  }, [tool, recordToolVisit]);

  if (!tool) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-4">
        <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">Tool not found</h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          We couldn’t find a tool matching “{slug}”. All 18 available utilities are listed in the main directory.
        </p>
        <div className="flex gap-3 pt-2">
          <Link
            to="/tools"
            className="px-4 py-2 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold"
          >
            Browse all 18 tools
          </Link>
          <Link
            to="/"
            className="px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const favorited = isFavorite(tool.id);
  const related = getRelatedTools(tool);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      {/* Breadcrumb & Back link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--ink-muted)]">
          <Link to="/" className="hover:text-[var(--ink-primary)] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          {category && (
            <>
              <Link to={`/category/${category.slug}`} className="hover:text-[var(--ink-primary)] transition-colors">
                {category.name}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </>
          )}
          <span className="text-[var(--ink-primary)] font-medium">{tool.name}</span>
        </nav>

        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Tools Directory</span>
        </Link>
      </div>

      {/* Header & Explanation */}
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div className="flex items-start gap-4 max-w-3xl">
          <div className="w-11 h-11 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] flex items-center justify-center text-[var(--ink-teal)] shrink-0">
            <ToolIcon name={tool.icon} className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-[var(--ink-muted)]">
              <span className="font-mono tabular-nums">No. {tool.number}</span>
              <span aria-hidden="true"> · </span>
              <span>{category?.name}</span>
              <span aria-hidden="true"> · </span>
              <span className="text-[var(--ink-teal)] font-medium">Available</span>
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
              {tool.name}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
              {tool.longDescription}
            </p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[var(--ink-teal)] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
              <span>Private by design · Runs in your browser.</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(tool.id, tool.name)}
          aria-pressed={favorited}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md border text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
            favorited
              ? 'border-[var(--accent-primary)]/45 bg-[var(--accent-soft)] text-[var(--accent-primary)]'
              : 'border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} aria-hidden="true" />
          <span>{favorited ? 'Saved in Favorites' : 'Save to Favorites'}</span>
        </button>
      </header>

      {/* Main Tool Workspace */}
      <section
        aria-label={`${tool.name} workspace`}
        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 sm:p-7"
      >
        <ErrorBoundary resetKey={tool.slug}>
          <ToolWorkspaceResolver toolId={tool.id} />
        </ErrorBoundary>
      </section>

      {/* Instructions, Limitations & Privacy Note */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">How to use</h2>
          <ol className="list-decimal list-inside space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
            {tool.instructions.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-4">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Things to know</h2>
            <ul className="list-disc list-inside space-y-1.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
              {tool.limitations.map((lim, idx) => (
                <li key={idx}>{lim}</li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-[var(--border-hairline)] flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-[var(--ink-teal)] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-[var(--ink-primary)]">Your data</p>
              <p className="text-xs text-[var(--ink-secondary)] leading-relaxed mt-0.5">
                {tool.privacyNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related Tools */}
      {related.length > 0 && (
        <section className="pt-6 border-t border-[var(--border-hairline)] space-y-4">
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">Related Tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {related.map((rel) => (
              <ToolCard key={rel.id} tool={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
