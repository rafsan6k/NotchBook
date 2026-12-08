import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Database,
  EyeOff,
  HardDrive,
  Search,
  ShieldCheck,
  UserX,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import {
  TOOL_REGISTRY,
  filterAndSortTools,
  getFeaturedTools,
  getToolById,
  getToolsByCategory,
} from '../data/toolRegistry';
import { useAppState } from '../context/AppStateContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ToolCard } from '../components/shared/ToolCard';
import { ToolIcon } from '../components/shared/ToolIcon';

const POPULAR_TOOL_IDS = [
  'study-planner',
  'exam-countdown',
  'percentage-calculator',
  'pdf-splitter',
  'quiz-maker',
  'attendance-tracker',
];

function EditorialComposition() {
  return (
    <div
      aria-hidden="true"
      className="hidden lg:flex items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-8"
    >
      <svg
        viewBox="0 0 360 280"
        fill="none"
        className="w-full max-w-[340px] h-auto"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle folio grid rules */}
        <line x1="24" y1="48" x2="336" y2="48" stroke="var(--border-hairline)" strokeWidth="1" />
        <line x1="24" y1="232" x2="336" y2="232" stroke="var(--border-hairline)" strokeWidth="1" />
        <line x1="180" y1="28" x2="180" y2="252" stroke="var(--border-hairline)" strokeWidth="1" strokeDasharray="3 4" />

        {/* Sand geometric balance block */}
        <rect
          x="46"
          y="78"
          width="116"
          height="130"
          rx="4"
          fill="#E1CFA6"
          fillOpacity="0.45"
          stroke="var(--border-strong)"
          strokeWidth="1"
        />

        {/* Deep blue-grey editorial slate */}
        <rect x="208" y="66" width="106" height="66" rx="4" fill="#395154" />
        <line x1="224" y1="90" x2="292" y2="90" stroke="#FEFCE1" strokeWidth="1.5" strokeOpacity="0.7" />
        <line x1="224" y1="106" x2="274" y2="106" stroke="#E1CFA6" strokeWidth="1.5" strokeOpacity="0.8" />

        {/* Calm fermata arch over focal dot */}
        <path
          d="M84 196C84 142.981 126.981 100 180 100C233.019 100 276 142.981 276 196"
          stroke="var(--ink-teal)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M116 196C116 160.654 144.654 132 180 132C215.346 132 244 160.654 244 196"
          stroke="#4C5E60"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Muted amber secondary cadence */}
        <circle cx="104" cy="144" r="14" fill="#E5B165" fillOpacity="0.85" />

        {/* Terracotta focal anchor */}
        <circle cx="180" cy="182" r="11" fill="#A54223" />

        {/* Horizon rule */}
        <line x1="62" y1="208" x2="298" y2="208" stroke="var(--ink-secondary)" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export function HomePage() {
  useDocumentMeta(
    'Wafflekit — Student Tools Platform',
    'Your tools. Your device. Your data. 18 free student tools for GPA calculations, study timers, PDF handling, flashcards, and notes. No account required.'
  );

  const navigate = useNavigate();
  const { recents } = useAppState();
  const [heroQuery, setHeroQuery] = useState('');

  const featuredTools = getFeaturedTools();
  const popularTools = POPULAR_TOOL_IDS.map((id) => getToolById(id)).filter(
    (t): t is NonNullable<typeof t> => Boolean(t)
  );

  const quickMatches = heroQuery.trim()
    ? filterAndSortTools(TOOL_REGISTRY, { query: heroQuery }).slice(0, 6)
    : [];

  const recentTools = recents
    .map((entry) => getToolById(entry.toolId))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .slice(0, 3);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/tools?q=${encodeURIComponent(q)}` : '/tools');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-20">
      {/* B. Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center flex-wrap gap-x-2.5 gap-y-1 text-sm sm:text-base font-semibold tracking-tight">
              <span className="text-[var(--accent-primary)]">Your tools.</span>
              <span className="text-[var(--border-strong)]" aria-hidden="true">/</span>
              <span className="text-[var(--ink-teal)]">Your device.</span>
              <span className="text-[var(--border-strong)]" aria-hidden="true">/</span>
              <span className="text-[var(--ink-primary)]">Your data.</span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-[var(--ink-muted)]">
              18 simple, free student tools · No account needed · Works right in your browser
            </p>
          </div>

          <h1 className="text-[2.25rem] sm:text-[3rem] lg:text-[3.375rem] font-semibold tracking-[-0.02em] text-[var(--ink-primary)] leading-[1.12]">
            A calm workspace for everyday student tasks.
          </h1>

          <p className="text-base sm:text-[17px] text-[var(--ink-secondary)] leading-relaxed max-w-xl">
            Calculate your GPA, time your study sessions, merge lecture PDFs, build flashcards, and track your classes—all in one place, with nothing to install.
          </p>

          <form onSubmit={handleHeroSearch} className="relative pt-2 max-w-2xl">
            <label htmlFor="hero-search" className="sr-only">
              Search all 18 student tools
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 min-w-0">
                <Search
                  className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="hero-search"
                  type="search"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search GPA, timer, PDF tools, flashcards…"
                  className="w-full pl-10 pr-4 py-3 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-3 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                Search
              </button>
              <Link
                to="/tools"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-elevated)] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Browse all 18 tools</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {heroQuery.trim() && (
              <div className="mt-3 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2">
                {quickMatches.length === 0 ? (
                  <p className="text-sm text-[var(--ink-secondary)] px-3 py-2">
                    No tools match “{heroQuery}”. Try searching for “GPA”, “PDF”, “timer”, or “quiz”.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--border-hairline)]">
                    {quickMatches.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          to={tool.route}
                          className="flex items-center justify-between gap-4 px-3 py-2.5 hover:bg-[var(--surface)] rounded transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[var(--ink-primary)]">{tool.name}</p>
                            <p className="text-xs text-[var(--ink-muted)] truncate">{tool.description}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </form>
        </div>

        <div className="lg:col-span-5">
          <EditorialComposition />
        </div>
      </section>

      {/* Recently Used (when populated) */}
      {recentTools.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[var(--ink-primary)]">Recently Used</h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Jump back into what you were working on.
              </p>
            </div>
            <Link to="/favorites" className="text-sm font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
              History &amp; favorites
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recentTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>
      )}

      {/* C. Featured Tools */}
      <section className="space-y-6">
        <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--ink-primary)]">Featured Tools</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              A few of our most used tools for studying, math, and documents.
            </p>
          </div>
          <Link to="/tools" className="text-sm font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
            View all 18 tools
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* D. Browse Categories */}
      <section id="categories" className="space-y-6 scroll-mt-20">
        <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--ink-primary)]">Browse by Category</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              18 focused tools arranged into 6 everyday categories.
            </p>
          </div>
          <Link to="/tools" className="text-sm font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
            View all 18
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CATEGORIES.map((cat, idx) => {
            const count = getToolsByCategory(cat.id).length;
            const indexLabel = String(idx + 1).padStart(2, '0');
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                  <span className="font-mono tabular-nums">
                    {indexLabel} · {count} tools
                  </span>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-primary)] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-[var(--ink-primary)]">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {cat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* E. Popular Tools */}
      <section className="space-y-6">
        <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[var(--ink-primary)]">Popular Everyday Tools</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Quick links to student favorites for planning, grades, and PDFs.
            </p>
          </div>
          <Link to="/tools" className="text-sm font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
            See all tools
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {popularTools.map((tool) => (
            <Link
              key={tool.id}
              to={tool.route}
              className="group flex items-center justify-between gap-4 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3.5 hover:border-[var(--border-strong)] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-8 h-8 rounded border border-[var(--border-hairline)] bg-[var(--surface)] flex items-center justify-center text-[var(--ink-teal)] shrink-0">
                  <ToolIcon name={tool.icon} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                    {tool.name}
                  </p>
                  <p className="text-xs text-[var(--ink-secondary)] truncate">{tool.description}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--accent-primary)] transition-transform group-hover:translate-x-0.5 shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      {/* Dedicated Privacy Section: Your data stays yours */}
      <section
        aria-labelledby="privacy-promise-heading"
        className="border-t border-[var(--border-hairline)] pt-12 sm:pt-16 space-y-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-[var(--accent-primary)] font-mono">
              Privacy by Design · Backend-Free
            </p>
            <h2 id="privacy-promise-heading" className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
              Your data stays yours.
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
              Every tool is designed to work directly in your browser. Your files and personal information stay on your device instead of being uploaded to our servers.
            </p>
          </div>
          <Link
            to="/privacy"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Read full privacy details</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
          {/* Principle 1 */}
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-2.5">
            <div className="w-8 h-8 rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] flex items-center justify-center text-[var(--ink-teal)]">
              <UserX className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              No account or login required
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              Start using any calculator, timer, or document tool right away. You never need to create a profile or hand over an email address.
            </p>
          </div>

          {/* Principle 2 */}
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-2.5">
            <div className="w-8 h-8 rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] flex items-center justify-center text-[var(--ink-teal)]">
              <HardDrive className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              No cloud storage
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              We do not store your files or drafts on remote servers. Everything you create stays right on your laptop or phone.
            </p>
          </div>

          {/* Principle 3 */}
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-2.5">
            <div className="w-8 h-8 rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] flex items-center justify-center text-[var(--ink-teal)]">
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              No unnecessary tracking or analytics
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              No behavioral tracking cookies, ad networks, or invasive analytics watching how you study.
            </p>
          </div>

          {/* Principle 4 */}
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-2.5">
            <div className="w-8 h-8 rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] flex items-center justify-center text-[var(--ink-teal)]">
              <Cpu className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Files are processed locally in the browser
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              PDF merging, page splitting, and image conversions happen right inside your browser memory. Your files are never sent across the internet.
            </p>
          </div>

          {/* Principle 5 */}
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-2.5 sm:col-span-2 lg:col-span-2">
            <div className="w-8 h-8 rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] flex items-center justify-center text-[var(--ink-teal)]">
              <Database className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Your saved tool data stays in your browser storage
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              Settings, flashcards, task lists, and attendance records are stored locally in your browser so you can pick up right where you left off.
            </p>
          </div>
        </div>
      </section>

      {/* Principles Band */}
      <section
        aria-label="Platform principles"
        className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[var(--border-hairline)] pt-10"
      >
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">Runs in your browser</h2>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            Calculations, focus timers, text cleanup, and PDF tools run locally on your own computer or phone.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">Saved on your device</h2>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            Your flashcards, study tasks, budget entries, and settings stay in your browser without cloud accounts.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">Clear, honest math</h2>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            We explain the formulas, scales, and counting rules for every tool so you always know how results are calculated.
          </p>
        </div>
      </section>
    </div>
  );
}
