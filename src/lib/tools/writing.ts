export interface WordCountMetrics {
  words: number;
  charactersWithSpaces: number;
  charactersWithoutSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeMinutes: number;
  readingTimeLabel: string;
}

export interface CharacterCountMetrics {
  graphemesWithSpaces: number;
  graphemesWithoutSpaces: number;
  codePointsWithSpaces: number;
  utf16UnitsWithSpaces: number;
  words: number;
  lines: number;
}

export function countGraphemes(text: string): number {
  if (!text) return 0;
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    let count = 0;
    for (const _seg of segmenter.segment(text)) {
      count++;
    }
    return count;
  }
  return Array.from(text).length;
}

export function analyzeWords(text: string, wpm: number = 200): WordCountMetrics {
  const safeWpm = Number.isFinite(wpm) && wpm > 0 ? wpm : 200;
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      words: 0,
      charactersWithSpaces: countGraphemes(text),
      charactersWithoutSpaces: countGraphemes(text.replace(/\s+/g, '')),
      sentences: 0,
      paragraphs: 0,
      readingTimeMinutes: 0,
      readingTimeLabel: '0 sec',
    };
  }

  const words = trimmed.split(/\s+/).filter(Boolean).length;
  const charactersWithSpaces = countGraphemes(text);
  const charactersWithoutSpaces = countGraphemes(text.replace(/\s+/g, ''));

  // Sentence heuristic: non-empty segments ending with ., !, or ? (or trailing text if at least 1 word)
  const sentenceMatches = trimmed.match(/[^.!?]+(?:[.!?]+|$)/g);
  const sentences = sentenceMatches
    ? sentenceMatches.filter((s) => s.trim().length > 0).length
    : 0;

  // Paragraph heuristic: blocks separated by one or more newlines
  const paragraphs = trimmed
    .split(/\r?\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  const readingTimeMinutes = words / safeWpm;
  const totalSeconds = Math.ceil(readingTimeMinutes * 60);
  let readingTimeLabel = '0 sec';
  if (totalSeconds > 0 && totalSeconds < 60) {
    readingTimeLabel = `${totalSeconds} sec`;
  } else if (totalSeconds >= 60) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    readingTimeLabel = secs > 0 ? `${mins} min ${secs} sec` : `${mins} min`;
  }

  return {
    words,
    charactersWithSpaces,
    charactersWithoutSpaces,
    sentences,
    paragraphs,
    readingTimeMinutes,
    readingTimeLabel,
  };
}

export function analyzeCharacters(text: string): CharacterCountMetrics {
  const graphemesWithSpaces = countGraphemes(text);
  const noSpaces = text.replace(/\s+/g, '');
  const graphemesWithoutSpaces = countGraphemes(noSpaces);
  const codePointsWithSpaces = Array.from(text).length;
  const utf16UnitsWithSpaces = text.length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const lines = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length;

  return {
    graphemesWithSpaces,
    graphemesWithoutSpaces,
    codePointsWithSpaces,
    utf16UnitsWithSpaces,
    words,
    lines,
  };
}

export type TextFormatOp =
  | 'uppercase'
  | 'lowercase'
  | 'titlecase'
  | 'sentencecase'
  | 'trim-spaces'
  | 'remove-blank-lines'
  | 'normalize-line-breaks';

const MINOR_TITLE_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'if',
  'in',
  'nor',
  'of',
  'on',
  'or',
  'so',
  'the',
  'to',
  'up',
  'yet',
]);

export function applyTextFormat(text: string, op: TextFormatOp): string {
  switch (op) {
    case 'uppercase':
      return text.toUpperCase();
    case 'lowercase':
      return text.toLowerCase();
    case 'titlecase': {
      const lines = text.split(/(\r\n|\r|\n)/);
      return lines
        .map((segment) => {
          if (/^\r?\n$|\r/.test(segment)) return segment;
          const words = segment.split(/(\s+)/);
          const wordIndices: number[] = [];
          words.forEach((w, idx) => {
            if (w.trim().length > 0) wordIndices.push(idx);
          });
          const firstIdx = wordIndices[0];
          const lastIdx = wordIndices[wordIndices.length - 1];
          return words
            .map((tok, idx) => {
              if (!tok.trim()) return tok;
              const lower = tok.toLowerCase();
              if (idx !== firstIdx && idx !== lastIdx && MINOR_TITLE_WORDS.has(lower)) {
                return lower;
              }
              return lower.replace(/^(\p{L}|\p{N})/u, (ch) => ch.toUpperCase());
            })
            .join('');
        })
        .join('');
    }
    case 'sentencecase': {
      const lower = text.toLowerCase();
      return lower.replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_m, prefix: string, ch: string) => {
        return prefix + ch.toUpperCase();
      });
    }
    case 'trim-spaces':
      return text
        .split(/\r\n|\r|\n/)
        .map((line) => line.trim().replace(/[ \t]{2,}/g, ' '))
        .join('\n')
        .trim();
    case 'remove-blank-lines':
      return text
        .replace(/\r\n|\r/g, '\n')
        .split('\n')
        .filter((line) => line.trim().length > 0)
        .join('\n');
    case 'normalize-line-breaks':
      return text.replace(/\r\n|\r/g, '\n').replace(/\n{3,}/g, '\n\n');
  }
}
