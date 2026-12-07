import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { CATEGORIES, getCategoryBySlug } from '../data/categories';
import { getToolsByCategory } from '../data/toolRegistry';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ToolCard } from '../components/shared/ToolCard';

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const category = slug ? getCategoryBySlug(slug) : undefined;

  useDocumentMeta(
    category ? `${category.name} Tools — NotchBook` : 'Category Not Found — NotchBook',
    category
      ? category.description
      : 'Browse all six academic and student-life tool categories on NotchBook.'
  );

  if (!category) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-4">
        <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">Category not found</h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          The requested tool category does not exist. Choose one of the six categories below or view all 18 tools.
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <Link
            to="/tools"
            className="px-4 py-2 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold"
          >
            Browse all tools
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={`/category/${c.slug}`}
              className="px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)]"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const tools = getToolsByCategory(category.id);
  const otherCategories = CATEGORIES.filter((c) => c.id !== category.id);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
        <Link to="/" className="hover:text-[var(--ink-primary)] transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <Link to="/tools" className="hover:text-[var(--ink-primary)] transition-colors">
          Tools
        </Link>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="text-[var(--ink-primary)] font-medium">{category.name}</span>
      </nav>

      <div className="max-w-3xl space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <p className="text-xs font-mono tabular-nums text-[var(--ink-teal)]">
          {tools.length} tools in this category
        </p>
        <h1 className="text-3xl font-semibold text-[var(--ink-primary)] tracking-tight">
          {category.name}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
          {category.description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>

      <section className="pt-8 border-t border-[var(--border-hairline)] space-y-4">
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">Other Categories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {otherCategories.map((c) => (
            <Link
              key={c.id}
              to={`/category/${c.slug}`}
              className="px-4 py-3 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] text-sm font-medium text-[var(--ink-primary)] transition-colors"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
