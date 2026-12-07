import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { TOOL_REGISTRY, filterAndSortTools } from '../data/toolRegistry';
import type { CategoryId } from '../types/tools';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ToolCard } from '../components/shared/ToolCard';

function parseCategory(raw: string | null): CategoryId | 'all' {
  if (raw && CATEGORIES.some((c) => c.id === raw)) {
    return raw as CategoryId;
  }
  return 'all';
}

function parseSort(raw: string | null): 'number' | 'az' | 'za' | 'featured' {
  if (raw === 'az' || raw === 'za' || raw === 'featured' || raw === 'number') {
    return raw;
  }
  return 'number';
}

export function ToolsDirectoryPage() {
  useDocumentMeta(
    'All 18 Student Tools — NotchBook',
    'Browse, search, and filter all 18 local-first student tools across Productivity, Calculators, PDF & Documents, Text & Writing, Study & Learning, and Student Management.'
  );

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [validCategory, setValidCategory] = useState<CategoryId | 'all'>(() =>
    parseCategory(searchParams.get('category'))
  );
  const [sortBy, setSortBy] = useState<'number' | 'az' | 'za' | 'featured'>(() =>
    parseSort(searchParams.get('sort'))
  );

  const urlQ = searchParams.get('q') ?? '';
  const urlCat = searchParams.get('category');
  const urlSort = searchParams.get('sort');
  const focusSearch = searchParams.get('focus') === 'search';

  useEffect(() => {
    setQuery(urlQ);
    setValidCategory(parseCategory(urlCat));
    setSortBy(parseSort(urlSort));
  }, [urlQ, urlCat, urlSort]);

  useEffect(() => {
    if (!focusSearch) return;
    const raf = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [focusSearch, location.key]);

  const syncUrl = (nextQ: string, nextCat: CategoryId | 'all', nextSort: string) => {
    const next = new URLSearchParams();
    if (nextQ) next.set('q', nextQ);
    if (nextCat !== 'all') next.set('category', nextCat);
    if (nextSort !== 'number') next.set('sort', nextSort);
    setSearchParams(next, { replace: true });
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    syncUrl(val, validCategory, sortBy);
  };

  const handleCategoryChange = (cat: CategoryId | 'all') => {
    setValidCategory(cat);
    syncUrl(query, cat, sortBy);
  };

  const handleSortChange = (sort: 'number' | 'az' | 'za' | 'featured') => {
    setSortBy(sort);
    syncUrl(query, validCategory, sort);
  };

  const clearAllFilters = () => {
    setQuery('');
    setValidCategory('all');
    setSortBy('number');
    setSearchParams({}, { replace: true });
  };

  const results = filterAndSortTools(TOOL_REGISTRY, {
    query,
    categoryId: validCategory,
    sortBy,
  });

  const hasActiveFilters = query.trim().length > 0 || validCategory !== 'all';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <div className="space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-medium text-[var(--ink-muted)]">Complete Directory</p>
        <h1 className="text-3xl font-semibold text-[var(--ink-primary)] tracking-tight">
          All Student Tools
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
          All {TOOL_REGISTRY.length} available browser tools arranged across {CATEGORIES.length} categories.
        </p>
      </div>

      {/* Search & Sort Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor="directory-search" className="sr-only">
              Search tools by name, description, or keyword
            </label>
            <Search
              className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="directory-search"
              type="search"
              autoFocus={focusSearch}
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search by tool name or keyword (e.g. GPA, PDF, timer)…"
              className="w-full pl-10 pr-4 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          <div className="sm:w-56">
            <label htmlFor="directory-sort" className="sr-only">
              Sort tools
            </label>
            <select
              id="directory-sort"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as 'number' | 'az' | 'za' | 'featured')}
              className="w-full px-3 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
            >
              <option value="number">Default order (01–18)</option>
              <option value="featured">Featured tools first</option>
              <option value="az">Alphabetical (A–Z)</option>
              <option value="za">Alphabetical (Z–A)</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            aria-pressed={validCategory === 'all'}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              validCategory === 'all'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                : 'border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
            }`}
          >
            All ({TOOL_REGISTRY.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              aria-pressed={validCategory === cat.id}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                validCategory === cat.id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                  : 'border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <p className="font-mono tabular-nums">
            Showing {results.length} of {TOOL_REGISTRY.length} tools
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 text-[var(--accent-primary)] font-medium hover:underline"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {results.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[var(--ink-primary)]">
            No matching tools found
          </p>
          <p className="text-sm text-[var(--ink-secondary)]">
            We couldn’t find any tools matching “{query}”. Try another keyword or reset your filters.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
            className="px-4 py-2 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {results.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
