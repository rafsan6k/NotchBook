import React, { useState } from 'react';
import { PREFERENCE_KEYS, STRUCTURED_KEYS } from '../lib/storage';
import { clearAllStructuredData } from '../lib/indexedDb';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useAppState } from '../context/AppStateContext';

export function PrivacyPage() {
  useDocumentMeta(
    'Privacy & Local Storage — Wafflekit',
    'How Wafflekit handles your data: local browser processing, zero accounts, no server tracking, and no file uploads.'
  );

  const { clearLocalToolState } = useAppState();
  const [clearedNotice, setClearedNotice] = useState(false);

  const handleClearToolData = async () => {
    try {
      const prefKeys = [
        PREFERENCE_KEYS.FAVORITES,
        PREFERENCE_KEYS.RECENTS,
        PREFERENCE_KEYS.POMODORO_SETTINGS,
      ];
      prefKeys.forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // ignore unavailable localStorage
    }
    await clearAllStructuredData(Object.values(STRUCTURED_KEYS));
    clearLocalToolState();
    setClearedNotice(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)] font-mono">
          Your tools. Your device. Your data.
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
          How your data and files are handled
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
          Wafflekit is built to be private, backend-free, and local-first. We don’t require accounts, we don’t run ads or trackers, and we never upload your files or assignments to external servers.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
          Where your data is stored
        </h2>
        <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--surface)] border-b border-[var(--border-hairline)] text-[var(--ink-primary)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Information</th>
                <th className="px-4 py-3 font-semibold">Where it lives</th>
                <th className="px-4 py-3 font-semibold">What happens to it</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] bg-[var(--surface-elevated)]">
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">Theme preferences &amp; timer intervals</td>
                <td className="px-4 py-3 font-mono text-xs text-[var(--ink-teal)]">localStorage</td>
                <td className="px-4 py-3 text-[var(--ink-secondary)]">Saved in your browser so Wafflekit remembers your display settings on this computer.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">Favorites &amp; Recently Used tools</td>
                <td className="px-4 py-3 font-mono text-xs text-[var(--ink-teal)]">localStorage</td>
                <td className="px-4 py-3 text-[var(--ink-secondary)]">Kept on your device so you can quickly return to tools. Never shared across devices.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">Tasks, exams, grades, flashcards, quizzes, budgets, attendance</td>
                <td className="px-4 py-3 font-mono text-xs text-[var(--ink-teal)]">IndexedDB (in-browser database)</td>
                <td className="px-4 py-3 text-[var(--ink-secondary)]">Stored on your computer or phone. If you clear your browser site data or cookies, these records will be erased.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">PDFs and uploaded images</td>
                <td className="px-4 py-3 font-mono text-xs text-[var(--ink-teal)]">Browser RAM (temporary memory)</td>
                <td className="px-4 py-3 text-[var(--ink-secondary)]">Processed directly inside your browser. Your documents and pictures are never sent to any server.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">Text typed into word counters or formatter</td>
                <td className="px-4 py-3 font-mono text-xs text-[var(--ink-teal)]">Active tab memory</td>
                <td className="px-4 py-3 text-[var(--ink-secondary)]">Only exists while your tab is open. Vanishes as soon as you close or refresh the tab.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3 text-sm text-[var(--ink-secondary)] leading-relaxed">
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
          Analytics, ads, and network requests
        </h2>
        <p>
          Wafflekit does not run advertising scripts, user tracking pixels, or third-party behavioral analytics. We do not sell data, build user profiles, or send your study notes to external AI models.
        </p>
        <p>
          When you open Wafflekit, your browser simply loads the static web page, icons, and fonts needed to display the tools on your screen.
        </p>
      </section>

      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Clear saved browser data</h2>
        <p className="text-xs text-[var(--ink-secondary)]">
          Want a completely fresh start? You can delete all locally saved Wafflekit data from this browser (tasks, exams, flashcard decks, quizzes, budget logs, attendance, and favorites).
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleClearToolData}
            className="px-4 py-2 rounded-md border border-[var(--status-error-border)] text-[var(--status-error-ink)] text-xs font-medium hover:bg-[var(--status-error-bg)] transition-colors"
          >
            Clear all saved Wafflekit data
          </button>
          {clearedNotice && (
            <span role="status" className="text-xs font-medium text-[var(--status-success-ink)]">
              Your saved data was cleared. Refresh the page to reset everything.
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
