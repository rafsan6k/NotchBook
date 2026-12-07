import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  BudgetEntry,
  BudgetEntryType,
  CURRENCY_OPTIONS,
  computeBudgetSummary,
  validateBudgetInput,
} from '../../lib/tools/studentLife';
import { getLocalIsoDate } from '../../lib/tools/studyPlanner';
import { STRUCTURED_KEYS } from '../../lib/storage';
import { useStructuredStore } from '../../hooks/useStructuredStore';

interface SavedBudgetState {
  currencyCode: string;
  entries: BudgetEntry[];
}

const DEFAULT_BUDGET_STATE: SavedBudgetState = {
  currencyCode: 'USD',
  entries: [],
};

function sanitizeBudgetState(raw: unknown): SavedBudgetState | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<SavedBudgetState>;
  const currencyCode = typeof candidate.currencyCode === 'string' && candidate.currencyCode ? candidate.currencyCode : 'USD';
  const entries = Array.isArray(candidate.entries) ? candidate.entries : [];
  return { currencyCode, entries };
}

const EXPENSE_CATEGORIES = ['Food & Groceries', 'Housing & Rent', 'Books & Supplies', 'Transport', 'Utilities', 'Other'];
const INCOME_CATEGORIES = ['Allowance', 'Part-time Job', 'Scholarship / Grant', 'Freelance', 'Other'];

export function BudgetPlannerTool() {
  const [budgetState, setBudgetState] = useStructuredStore<SavedBudgetState>(
    STRUCTURED_KEYS.BUDGET,
    DEFAULT_BUDGET_STATE,
    { sanitize: sanitizeBudgetState }
  );

  const { currencyCode, entries } = budgetState;

  const [type, setType] = useState<BudgetEntryType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food & Groceries');
  const [date, setDate] = useState(() => getLocalIsoDate());
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [filterType, setFilterType] = useState<'all' | BudgetEntryType>('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const currency = CURRENCY_OPTIONS.find((c) => c.code === currencyCode) ?? CURRENCY_OPTIONS[0];

  const formatMoney = (val: number) => {
    const abs = Math.abs(val).toFixed(2);
    return val < 0 ? `-${currency.symbol}${abs}` : `${currency.symbol}${abs}`;
  };

  const handleTypeSwitch = (nextType: BudgetEntryType) => {
    setType(nextType);
    setCategory(nextType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateBudgetInput({ amount, category, date });
    if (!check.valid || check.parsedAmount === undefined) {
      setFormError(check.error ?? 'Invalid entry.');
      return;
    }
    setFormError(null);
    const created: BudgetEntry = {
      id: crypto.randomUUID(),
      type,
      amount: check.parsedAmount,
      category,
      date,
      note: note.trim(),
    };
    setBudgetState((prev) => ({ ...prev, entries: [created, ...prev.entries] }));
    setAmount('');
    setNote('');
  };

  const startEdit = (entry: BudgetEntry) => {
    setEditingId(entry.id);
    setEditAmount(String(entry.amount));
    setEditCategory(entry.category);
    setEditDate(entry.date);
    setEditNote(entry.note);
    setEditError(null);
  };

  const saveEdit = (id: string) => {
    const check = validateBudgetInput({ amount: editAmount, category: editCategory, date: editDate });
    if (!check.valid || check.parsedAmount === undefined) {
      setEditError(check.error ?? 'Invalid values.');
      return;
    }
    setBudgetState((prev) => ({
      ...prev,
      entries: prev.entries.map((item) =>
        item.id === id
          ? {
              ...item,
              amount: check.parsedAmount!,
              category: editCategory,
              date: editDate,
              note: editNote.trim(),
            }
          : item
      ),
    }));
    setEditingId(null);
    setEditError(null);
  };

  const deleteEntry = (id: string) => {
    setBudgetState((prev) => ({ ...prev, entries: prev.entries.filter((e) => e.id !== id) }));
  };

  const filtered = entries.filter((e) => {
    if (filterType !== 'all' && e.type !== filterType) return false;
    if (filterCategory !== 'all' && e.category !== filterCategory) return false;
    return true;
  });

  const summary = computeBudgetSummary(filtered);
  const allUsedCategories = Array.from(new Set(entries.map((e) => e.category)));

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs text-[var(--ink-muted)]">
          Personal planning aid only — not financial advice. Changing currency label updates formatting only and does not convert exchange rates.
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="budget-currency" className="text-xs font-medium text-[var(--ink-muted)]">
            Currency label:
          </label>
          <select
            id="budget-currency"
            value={currencyCode}
            onChange={(e) => setBudgetState((prev) => ({ ...prev, currencyCode: e.target.value }))}
            className="px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--ink-primary)]"
          >
            {CURRENCY_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">Total Income</p>
          <p data-testid="budget-income" className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--status-success-ink)]">
            {formatMoney(summary.totalIncome)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">Total Expenses</p>
          <p data-testid="budget-expenses" className="mt-1 text-2xl font-mono font-semibold tabular-nums text-[var(--status-error-ink)]">
            {formatMoney(summary.totalExpenses)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">Remaining Balance</p>
          <p
            data-testid="budget-balance"
            className={`mt-1 text-2xl font-mono font-semibold tabular-nums ${
              summary.balance >= 0 ? 'text-[var(--accent-primary)]' : 'text-[var(--status-error-ink)]'
            }`}
          >
            {formatMoney(summary.balance)}
          </p>
        </div>
      </div>

      {/* Add Entry Form */}
      <form
        noValidate
        onSubmit={handleAddEntry}
        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Add Budget Entry</h2>
          <div className="flex items-center gap-1 p-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                type === 'expense'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                type === 'income'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Income
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="budget-amount" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Amount ({currency.symbol})
            </label>
            <input
              id="budget-amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-mono tabular-nums text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>

          <div>
            <label htmlFor="budget-cat" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Category
            </label>
            <select
              id="budget-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
            >
              {(type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="budget-date" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Date
            </label>
            <input
              id="budget-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
            />
          </div>

          <div>
            <label htmlFor="budget-note" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Note (optional)
            </label>
            <input
              id="budget-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Biology textbook"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
        </div>

        {formError && <p role="alert" className="text-xs text-[var(--status-error-ink)]">{formError}</p>}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add {type}</span>
        </button>
      </form>

      {/* Filters */}
      {entries.length > 0 && (
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label htmlFor="filter-type" className="sr-only">Filter by type</label>
            <select
              id="filter-type"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as 'all' | BudgetEntryType)}
              className="px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs text-[var(--ink-primary)]"
            >
              <option value="all">All types</option>
              <option value="income">Income only</option>
              <option value="expense">Expenses only</option>
            </select>
          </div>
          <div>
            <label htmlFor="filter-cat" className="sr-only">Filter by category</label>
            <select
              id="filter-cat"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs text-[var(--ink-primary)]"
            >
              <option value="all">All categories</option>
              {allUsedCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Entries Table */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">No budget entries to display</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Add an income or expense entry above. Data is stored locally in your browser.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-lg overflow-hidden">
          {filtered.map((entry) => (
            <li key={entry.id} className="p-4 bg-[var(--surface)]">
              {editingId === entry.id ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label htmlFor={`ba-${entry.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">Amount</label>
                      <input
                        id={`ba-${entry.id}`}
                        type="number"
                        step="0.01"
                        value={editAmount}
                        onChange={(e) => setEditAmount(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm font-mono text-[var(--ink-primary)]"
                      />
                    </div>
                    <div>
                      <label htmlFor={`bc-${entry.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">Category</label>
                      <input
                        id={`bc-${entry.id}`}
                        type="text"
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                      />
                    </div>
                    <div>
                      <label htmlFor={`bd-${entry.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">Date</label>
                      <input
                        id={`bd-${entry.id}`}
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                      />
                    </div>
                    <div>
                      <label htmlFor={`bn-${entry.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">Note</label>
                      <input
                        id={`bn-${entry.id}`}
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                      />
                    </div>
                  </div>
                  {editError && <p role="alert" className="text-xs text-[var(--status-error-ink)]">{editError}</p>}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => saveEdit(entry.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-xs font-semibold hover:bg-[var(--accent-primary-hover)]"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-xs text-[var(--ink-primary)]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--ink-primary)]">
                      {entry.category}
                      {entry.note ? <span className="font-normal text-[var(--ink-secondary)]"> — {entry.note}</span> : null}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] font-mono tabular-nums mt-0.5">
                      {entry.type === 'income' ? 'Income' : 'Expense'} · {entry.date}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-sm font-mono font-semibold tabular-nums ${
                        entry.type === 'income' ? 'text-[var(--status-success-ink)]' : 'text-[var(--status-error-ink)]'
                      }`}
                    >
                      {entry.type === 'income' ? '+' : '−'}
                      {formatMoney(entry.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => startEdit(entry)}
                      aria-label={`Edit ${entry.category} entry`}
                      className="p-1.5 rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEntry(entry.id)}
                      aria-label={`Delete ${entry.category} entry`}
                      className="p-1.5 rounded-md text-[var(--ink-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-ink)]"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
