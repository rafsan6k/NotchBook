import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../data/categories';

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--surface)] mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-2.5">
            <Link to="/" className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
              NotchBook
            </Link>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)] font-mono">
              Your tools. Your device. Your data.
            </p>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              Simple, useful tools for students. Designed with your privacy in mind.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--ink-primary)] mb-3">Platform</h2>
            <ul className="space-y-2 text-sm text-[var(--ink-secondary)]">
              <li>
                <Link to="/" className="hover:text-[var(--ink-primary)] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/tools" className="hover:text-[var(--ink-primary)] transition-colors">
                  All 18 Tools
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-[var(--ink-primary)] transition-colors">
                  Favorites &amp; Recently Used
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--ink-primary)] mb-3">Categories</h2>
            <ul className="space-y-2 text-sm text-[var(--ink-secondary)]">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="hover:text-[var(--ink-primary)] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--ink-primary)] mb-3">Information</h2>
            <ul className="space-y-2 text-sm text-[var(--ink-secondary)]">
              <li>
                <Link to="/about" className="hover:text-[var(--ink-primary)] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[var(--ink-primary)] transition-colors">
                  Privacy &amp; Local Storage
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[var(--ink-primary)] transition-colors">
                  Contact &amp; Feedback
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <div className="space-y-0.5">
            <p className="font-medium text-[var(--ink-primary)]">NotchBook · Your tools. Your device. Your data.</p>
            <p>Simple, useful tools for students. Designed with your privacy in mind.</p>
          </div>
          <p className="sm:text-right max-w-sm">Calculations and PDF processing run locally in your browser; saved items remain on this device.</p>
        </div>
      </div>
    </footer>
  );
}
