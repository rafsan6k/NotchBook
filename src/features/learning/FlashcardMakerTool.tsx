import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Pencil,
  Plus,
  RotateCw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CardRating,
  Flashcard,
  FlashcardDeck,
  parseImportedDeckJson,
  reorderCards,
  validateFlashcardInput,
} from '../../lib/tools/learning';
import { STRUCTURED_KEYS } from '../../lib/storage';
import { useStructuredStore } from '../../hooks/useStructuredStore';

const SAMPLE_DECK: FlashcardDeck = {
  id: 'sample-bio-1',
  title: 'Cell Biology Basics',
  updatedAt: Date.now(),
  cards: [
    {
      id: 'sc-1',
      question: 'Which organelle generates most of the cell’s ATP via aerobic respiration?',
      answer: 'Mitochondria',
      rating: 'unrated',
    },
    {
      id: 'sc-2',
      question: 'What process copies DNA into messenger RNA (mRNA)?',
      answer: 'Transcription',
      rating: 'unrated',
    },
  ],
};

const sanitizeDecks = (raw: unknown): FlashcardDeck[] | null =>
  Array.isArray(raw) ? (raw as FlashcardDeck[]) : null;

export function FlashcardMakerTool() {
  const [activeDeckId, setActiveDeckId] = useState<string>(SAMPLE_DECK.id);
  const [decks, setDecks] = useStructuredStore<FlashcardDeck[]>(
    STRUCTURED_KEYS.FLASHCARD_DECKS,
    [SAMPLE_DECK],
    {
      sanitize: sanitizeDecks,
      onHydrate: (loaded) => {
        setActiveDeckId((prev) => (loaded.some((d) => d.id === prev) ? prev : loaded[0]?.id ?? ''));
      },
    }
  );
  const [mode, setMode] = useState<'manage' | 'study'>('manage');

  // Deck creation
  const [newDeckTitle, setNewDeckTitle] = useState('');
  const [deckError, setDeckError] = useState<string | null>(null);
  const [confirmDeleteDeck, setConfirmDeleteDeck] = useState(false);

  // Card creation & editing
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [cardError, setCardError] = useState<string | null>(null);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editQ, setEditQ] = useState('');
  const [editA, setEditA] = useState('');

  // Study mode state
  const [studyIndex, setStudyIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const activeDeck = decks.find((d) => d.id === activeDeckId) ?? decks[0] ?? null;

  const updateActiveDeck = (updater: (deck: FlashcardDeck) => FlashcardDeck) => {
    if (!activeDeck) return;
    setDecks((prev) =>
      prev.map((d) => (d.id === activeDeck.id ? { ...updater(d), updatedAt: Date.now() } : d))
    );
  };

  const handleCreateDeck = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDeckTitle.trim();
    if (!trimmed) {
      setDeckError('Enter a deck title.');
      return;
    }
    setDeckError(null);
    const created: FlashcardDeck = {
      id: crypto.randomUUID(),
      title: trimmed,
      cards: [],
      updatedAt: Date.now(),
    };
    setDecks((prev) => [created, ...prev]);
    setActiveDeckId(created.id);
    setNewDeckTitle('');
    setStudyIndex(0);
    setFlipped(false);
  };

  const handleDeleteDeck = () => {
    if (!activeDeck) return;
    const remaining = decks.filter((d) => d.id !== activeDeck.id);
    setDecks(remaining);
    setActiveDeckId(remaining[0]?.id ?? '');
    setConfirmDeleteDeck(false);
    setStudyIndex(0);
    setFlipped(false);
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateFlashcardInput(question, answer);
    if (!check.valid) {
      setCardError(check.error ?? 'Invalid flashcard.');
      return;
    }
    setCardError(null);
    const newCard: Flashcard = {
      id: crypto.randomUUID(),
      question: question.trim(),
      answer: answer.trim(),
      rating: 'unrated',
    };
    updateActiveDeck((d) => ({ ...d, cards: [...d.cards, newCard] }));
    setQuestion('');
    setAnswer('');
  };

  const handleSaveCardEdit = (cardId: string) => {
    const check = validateFlashcardInput(editQ, editA);
    if (!check.valid) {
      setCardError(check.error ?? 'Invalid flashcard.');
      return;
    }
    setCardError(null);
    updateActiveDeck((d) => ({
      ...d,
      cards: d.cards.map((c) => (c.id === cardId ? { ...c, question: editQ.trim(), answer: editA.trim() } : c)),
    }));
    setEditingCardId(null);
  };

  const handleMoveCard = (idx: number, delta: -1 | 1) => {
    if (!activeDeck) return;
    updateActiveDeck((d) => ({ ...d, cards: reorderCards(d.cards, idx, idx + delta) }));
  };

  const handleDeleteCard = (cardId: string) => {
    updateActiveDeck((d) => ({ ...d, cards: d.cards.filter((c) => c.id !== cardId) }));
  };

  const handleRateCard = (cardId: string, rating: CardRating) => {
    updateActiveDeck((d) => ({
      ...d,
      cards: d.cards.map((c) => (c.id === cardId ? { ...c, rating } : c)),
    }));
  };

  const handleExportDeck = () => {
    if (!activeDeck) return;
    const json = JSON.stringify(activeDeck, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDeck.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'deck'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportDeck = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const text = await file.text();
    const res = parseImportedDeckJson(text);
    if (!res.ok) {
      setImportNotice(res.error);
      return;
    }
    setDecks((prev) => [res.deck, ...prev]);
    setActiveDeckId(res.deck.id);
    setImportNotice(`Imported "${res.deck.title}" (${res.deck.cards.length} cards).`);
  };

  const cards = activeDeck?.cards ?? [];
  const safeStudyIndex = Math.min(studyIndex, Math.max(0, cards.length - 1));
  const currentCard = cards[safeStudyIndex] ?? null;
  const knownCount = cards.filter((c) => c.rating === 'known').length;
  const reviewCount = cards.filter((c) => c.rating === 'review').length;

  return (
    <div className="space-y-6">
      {/* Deck Selector & Creation */}
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full sm:w-72">
            <label htmlFor="fc-deck-select" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
              Active Deck
            </label>
            <select
              id="fc-deck-select"
              value={activeDeck?.id ?? ''}
              onChange={(e) => {
                setActiveDeckId(e.target.value);
                setStudyIndex(0);
                setFlipped(false);
                setConfirmDeleteDeck(false);
              }}
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
            >
              {decks.length === 0 && <option value="">No decks available</option>}
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title} ({d.cards.length} cards)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
            <button
              type="button"
              onClick={() => setMode('manage')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                mode === 'manage'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Edit Deck
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('study');
                setStudyIndex(0);
                setFlipped(false);
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                mode === 'study'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Study Mode
            </button>
          </div>
        </div>

        <form onSubmit={handleCreateDeck} className="flex flex-wrap items-end gap-3 pt-2 border-t border-[var(--border-hairline)]">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="fc-new-deck" className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
              Create new deck
            </label>
            <input
              id="fc-new-deck"
              type="text"
              value={newDeckTitle}
              onChange={(e) => setNewDeckTitle(e.target.value)}
              placeholder="e.g., Spanish Vocabulary"
              className="w-full px-3 py-2 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New deck</span>
          </button>

          {activeDeck && (
            <button
              type="button"
              onClick={handleExportDeck}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export JSON</span>
            </button>
          )}

          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Import JSON</span>
            <input type="file" accept=".json,application/json" onChange={handleImportDeck} className="sr-only" />
          </label>
        </form>

        {deckError && <p role="alert" className="text-xs text-[var(--status-error-ink)]">{deckError}</p>}
        {importNotice && <p role="status" className="text-xs text-[var(--status-success-ink)]">{importNotice}</p>}
      </div>

      {!activeDeck ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--ink-primary)]">No flashcard decks</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">Create a new deck above to begin adding cards.</p>
        </div>
      ) : mode === 'manage' ? (
        <div className="space-y-6">
          <form onSubmit={handleAddCard} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Add card to “{activeDeck.title}”
              </h2>
              {confirmDeleteDeck ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[var(--status-error-ink)]">Delete this deck?</span>
                  <button
                    type="button"
                    onClick={handleDeleteDeck}
                    className="px-2.5 py-1 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-medium"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteDeck(false)}
                    className="px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteDeck(true)}
                  className="text-xs text-[var(--ink-muted)] hover:text-[var(--status-error-ink)] transition-colors"
                >
                  Delete deck
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fc-q" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                  Question (front)
                </label>
                <textarea
                  id="fc-q"
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Enter question or prompt..."
                  className="w-full p-3 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                />
              </div>
              <div>
                <label htmlFor="fc-a" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
                  Answer (back)
                </label>
                <textarea
                  id="fc-a"
                  rows={3}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Enter answer or explanation..."
                  className="w-full p-3 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                />
              </div>
            </div>

            {cardError && <p role="alert" className="text-xs text-[var(--status-error-ink)]">{cardError}</p>}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add card</span>
            </button>
          </form>

          {cards.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
              <p className="text-sm font-medium text-[var(--ink-primary)]">This deck has no cards yet</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">Add your first flashcard above.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {cards.map((card, idx) => (
                <li key={card.id} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-4">
                  {editingCardId === card.id ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor={`eq-${card.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">Question</label>
                          <input
                            id={`eq-${card.id}`}
                            type="text"
                            value={editQ}
                            onChange={(e) => setEditQ(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                          />
                        </div>
                        <div>
                          <label htmlFor={`ea-${card.id}`} className="block text-xs text-[var(--ink-muted)] mb-1">Answer</label>
                          <input
                            id={`ea-${card.id}`}
                            type="text"
                            value={editA}
                            onChange={(e) => setEditA(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-sm text-[var(--ink-primary)]"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveCardEdit(card.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-xs font-semibold hover:bg-[var(--accent-primary-hover)]"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCardId(null)}
                          className="px-3 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-xs text-[var(--ink-primary)]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs text-[var(--ink-muted)]">
                          Card {idx + 1} · {card.rating === 'known' ? 'Known' : card.rating === 'review' ? 'Needs review' : 'Unrated'}
                        </p>
                        <p className="text-sm font-medium text-[var(--ink-primary)]">{card.question}</p>
                        <p className="text-sm text-[var(--ink-secondary)]">Answer: {card.answer}</p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveCard(idx, -1)}
                          aria-label={`Move card ${idx + 1} up`}
                          className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] disabled:opacity-35"
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === cards.length - 1}
                          onClick={() => handleMoveCard(idx, 1)}
                          aria-label={`Move card ${idx + 1} down`}
                          className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] disabled:opacity-35"
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCardId(card.id);
                            setEditQ(card.question);
                            setEditA(card.answer);
                          }}
                          aria-label={`Edit card ${idx + 1}`}
                          className="p-1.5 rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCard(card.id)}
                          aria-label={`Delete card ${idx + 1}`}
                          className="p-1.5 rounded-md text-[var(--ink-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error-ink)]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        /* Study Mode */
        <div className="space-y-6">
          {cards.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
              <p className="text-sm font-medium text-[var(--ink-primary)]">No cards to study in this deck</p>
              <button
                type="button"
                onClick={() => setMode('manage')}
                className="mt-3 px-4 py-2 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-xs font-semibold hover:bg-[var(--accent-primary-hover)]"
              >
                Add cards first
              </button>
            </div>
          ) : currentCard ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                <span>
                  Card {safeStudyIndex + 1} of {cards.length}
                </span>
                <span>
                  Known: {knownCount} · Needs review: {reviewCount}
                </span>
              </div>

              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-8 min-h-[220px] flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[var(--accent-primary)] mb-3">
                    {flipped ? 'Answer' : 'Question'}
                  </p>
                  <p className="text-xl font-medium text-[var(--ink-primary)] leading-relaxed">
                    {flipped ? currentCard.answer : currentCard.question}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setFlipped((f) => !f)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-sm font-semibold hover:bg-[var(--accent-primary-hover)] transition-colors"
                  >
                    <RotateCw className="w-4 h-4" aria-hidden="true" />
                    <span>{flipped ? 'Show question' : 'Flip to reveal answer'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRateCard(currentCard.id, 'review')}
                      aria-pressed={currentCard.rating === 'review'}
                      className={`px-3 py-2 rounded-md border text-xs font-medium transition-colors ${
                        currentCard.rating === 'review'
                          ? 'border-[var(--status-warn-border)] bg-[var(--status-warn-bg)] text-[var(--status-warn-ink)]'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      Needs review
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRateCard(currentCard.id, 'known')}
                      aria-pressed={currentCard.rating === 'known'}
                      className={`px-3 py-2 rounded-md border text-xs font-medium transition-colors ${
                        currentCard.rating === 'known'
                          ? 'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-ink)]'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      Known
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={safeStudyIndex === 0}
                  onClick={() => {
                    setStudyIndex((i) => Math.max(0, i - 1));
                    setFlipped(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                {safeStudyIndex === cards.length - 1 ? (
                  <p className="text-xs font-medium text-[var(--status-success-ink)]">
                    End of deck reached ({knownCount}/{cards.length} marked Known)
                  </p>
                ) : null}

                <button
                  type="button"
                  disabled={safeStudyIndex >= cards.length - 1}
                  onClick={() => {
                    setStudyIndex((i) => Math.min(cards.length - 1, i + 1));
                    setFlipped(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
