import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { TOOL_REGISTRY } from '../data/toolRegistry';

export function ContactPage() {
  useDocumentMeta(
    'Contact & Feedback — NotchBook',
    'Send feedback, suggest a new tool, or report a bug. Everything stays private on your end.'
  );

  const [category, setCategory] = useState('Bug or error');
  const [toolSlug, setToolSlug] = useState('general');
  const [summary, setSummary] = useState('');
  const [copied, setCopied] = useState(false);

  const formattedDraft = [
    `Category: ${category}`,
    `Tool: ${toolSlug === 'general' ? 'General Platform' : toolSlug}`,
    `Browser: ${typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown'}`,
    '',
    summary.trim() || '(Describe the issue or suggestion here)',
  ].join('\n');

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(formattedDraft);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-medium text-[var(--accent-primary)]">Contact &amp; Feedback</p>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
          Send feedback or report a bug
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
          NotchBook runs locally on your computer without a central server. Because of that, this form doesn’t send an email directly. Instead, it formats a clean summary with your browser specs that you can easily copy and paste into an email or message.
        </p>
      </header>

      <div className="rounded-md border border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] p-4 text-xs text-[var(--status-warn-ink)] leading-relaxed">
        <strong>Privacy reminder:</strong> Please do not paste personal student ID numbers, official transcripts, or private documents in feedback reports.
      </div>

      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
          Prepare your feedback
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="fb-cat" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              What is this about?
            </label>
            <select
              id="fb-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--ink-primary)]"
            >
              <option value="Bug or error">Bug or error</option>
              <option value="Calculation discrepancy">Calculation or formula issue</option>
              <option value="Tool suggestion">Tool or feature idea</option>
              <option value="Accessibility feedback">Accessibility feedback</option>
            </select>
          </div>

          <div>
            <label htmlFor="fb-tool" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Which tool?
            </label>
            <select
              id="fb-tool"
              value={toolSlug}
              onChange={(e) => setToolSlug(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--ink-primary)]"
            >
              <option value="general">Whole website / general</option>
              {TOOL_REGISTRY.map((t) => (
                <option key={t.id} value={t.slug}>
                  {t.number}. {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="fb-summary" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            Your note
          </label>
          <textarea
            id="fb-summary"
            rows={5}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Tell us what happened, what you expected, or what you would like added..."
            className="w-full p-3 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--ink-muted)]">
            Copies directly to your clipboard.
          </p>
          <button
            type="button"
            onClick={handleCopyDraft}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>{copied ? 'Copied to clipboard!' : 'Copy feedback summary'}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
