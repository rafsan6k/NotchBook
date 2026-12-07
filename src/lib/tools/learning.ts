export type CardRating = 'unrated' | 'known' | 'review';

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  rating: CardRating;
}

export interface FlashcardDeck {
  id: string;
  title: string;
  cards: Flashcard[];
  updatedAt: number;
}

export function validateFlashcardInput(question: string, answer: string): { valid: boolean; error?: string } {
  if (!question.trim()) {
    return { valid: false, error: 'Question / front text is required.' };
  }
  if (!answer.trim()) {
    return { valid: false, error: 'Answer / back text is required.' };
  }
  return { valid: true };
}

export function reorderCards(cards: Flashcard[], fromIndex: number, toIndex: number): Flashcard[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= cards.length ||
    toIndex >= cards.length ||
    fromIndex === toIndex
  ) {
    return cards;
  }
  const copy = [...cards];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function parseImportedDeckJson(raw: string): { ok: true; deck: FlashcardDeck } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<FlashcardDeck>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.title !== 'string' || !Array.isArray(parsed.cards)) {
      return { ok: false, error: 'Invalid deck JSON format. Expected { title, cards }.' };
    }
    const cleanCards: Flashcard[] = [];
    for (const c of parsed.cards) {
      if (c && typeof c.question === 'string' && typeof c.answer === 'string' && c.question.trim() && c.answer.trim()) {
        cleanCards.push({
          id: typeof c.id === 'string' && c.id ? c.id : crypto.randomUUID(),
          question: c.question.trim(),
          answer: c.answer.trim(),
          rating: c.rating === 'known' || c.rating === 'review' ? c.rating : 'unrated',
        });
      }
    }
    return {
      ok: true,
      deck: {
        id: crypto.randomUUID(),
        title: parsed.title.trim() || 'Imported Deck',
        cards: cleanCards,
        updatedAt: Date.now(),
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON file.' };
  }
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface QuizRecord {
  id: string;
  title: string;
  questions: QuizQuestion[];
  updatedAt: number;
}

export interface QuizSubmissionResult {
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  correctCount: number;
  percentage: number;
  breakdown: {
    questionId: string;
    prompt: string;
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
  }[];
}

export function validateQuizQuestion(
  prompt: string,
  options: string[],
  correctIndex: number
): { valid: boolean; error?: string } {
  if (!prompt.trim()) {
    return { valid: false, error: 'Question prompt cannot be empty.' };
  }
  const nonEmptyOptions = options.map((o) => o.trim()).filter(Boolean);
  if (nonEmptyOptions.length < 2) {
    return { valid: false, error: 'Provide at least 2 non-empty answer options.' };
  }
  if (
    !Number.isInteger(correctIndex) ||
    correctIndex < 0 ||
    correctIndex >= options.length ||
    !options[correctIndex]?.trim()
  ) {
    return { valid: false, error: 'Select one valid, non-empty option as the correct answer.' };
  }
  return { valid: true };
}

export function scoreQuiz(
  questions: QuizQuestion[],
  selections: Record<string, number | undefined>
): QuizSubmissionResult {
  let answeredCount = 0;
  let correctCount = 0;
  const breakdown = questions.map((q) => {
    const selected = selections[q.id];
    const hasSelected = typeof selected === 'number' && selected >= 0 && selected < q.options.length;
    if (hasSelected) answeredCount++;
    const isCorrect = hasSelected && selected === q.correctIndex;
    if (isCorrect) correctCount++;
    return {
      questionId: q.id,
      prompt: q.prompt,
      selectedIndex: hasSelected ? selected : null,
      correctIndex: q.correctIndex,
      isCorrect,
    };
  });

  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? Number(((correctCount / totalQuestions) * 100).toFixed(1)) : 0;

  return {
    totalQuestions,
    answeredCount,
    unansweredCount: totalQuestions - answeredCount,
    correctCount,
    percentage,
    breakdown,
  };
}
