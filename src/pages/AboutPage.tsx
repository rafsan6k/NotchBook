import React from 'react';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function AboutPage() {
  useDocumentMeta(
    'About — NotchBook Student Tools Platform',
    'Why NotchBook exists: 18 free, private student tools that run locally in your browser.'
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)] font-mono">
          Your tools. Your device. Your data.
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-primary)]">
          Simple, honest tools for everyday student work.
        </h1>
        <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
          Most students have ten tabs open just to get through homework: one site for a study timer, another for GPA calculations that asks for an email, and an ad-heavy converter to merge two PDFs. NotchBook puts 18 practical tools into one quiet, distraction-free place. You don’t need an account, and your files never leave your device.
        </p>
      </header>

      <section className="space-y-4 border-t border-[var(--border-hairline)] pt-8">
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">How we built it</h2>
        <ul className="space-y-3 text-sm text-[var(--ink-secondary)] leading-relaxed">
          <li>
            <strong className="text-[var(--ink-primary)] font-semibold">No accounts or logins:</strong> Every tool works immediately. We will never ask for your email address or make you create a password.
          </li>
          <li>
            <strong className="text-[var(--ink-primary)] font-semibold">Runs right on your device:</strong> Your math calculations, study tasks, flashcards, and PDFs are processed right in your browser.
          </li>
          <li>
            <strong className="text-[var(--ink-primary)] font-semibold">Clear math and assumptions:</strong> We show you the exact grading scales, reading speeds, and calculation formulas next to each tool so you understand how the numbers work.
          </li>
          <li>
            <strong className="text-[var(--ink-primary)] font-semibold">Real tools that work:</strong> Every tool in our directory is complete, working, and ready to use.
          </li>
        </ul>
      </section>

      <section className="space-y-3 border-t border-[var(--border-hairline)] pt-8">
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">What NotchBook is (and isn’t)</h2>
        <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
          NotchBook is a handy set of 18 everyday utilities: calculating a grade, setting a focus timer, combining lecture slides, or testing your recall with flashcards. It is designed to be a quick, reliable helper for your studies—not a replacement for your university’s official transcript portal or course software.
        </p>
        <div className="pt-3">
          <Link
            to="/tools"
            className="inline-block px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            Browse all 18 tools
          </Link>
        </div>
      </section>
    </div>
  );
}
