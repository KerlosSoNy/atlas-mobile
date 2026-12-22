// Atlas Mobile - search text helpers, ported from the web's src/lib/searchQuery.ts.

/** Arabic diacritics and tatweel, removed before a search. */
const ARABIC_MARKS = /[\u064B-\u0652\u0670\u0640]/g;

/** The web's normalizeSearchQuery: NFC, no Arabic marks, ة → ه, single spaces. Keeps Arabic letters. */
export function normalizeSearchQuery(text: string): string {
  return text.normalize('NFC').replace(ARABIC_MARKS, '').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
}

/** Letters the search treats as the same. */
const EQUIVALENT_CHARS: Record<string, string> = {
  'ه': '[هة]',
  'ة': '[هة]',
  'ا': '[اأإآ]',
  'أ': '[اأإآ]',
  'إ': '[اأإآ]',
  'آ': '[اأإآ]',
  'ي': '[يى]',
  'ى': '[يى]',
};

const escape = (c: string) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordPattern = (word: string) => Array.from(word).map((c) => EQUIVALENT_CHARS[c] ?? escape(c)).join('');

export type QueryPart = { text: string; match: boolean };

/** Splits text into the parts that match a word of the query (2+ letters) and the rest, to highlight matches. */
export function splitByQuery(text: string, query: string): QueryPart[] {
  const words = normalizeSearchQuery(query)
    .split(' ')
    .filter((w) => w.length >= 2)
    .sort((a, b) => b.length - a.length);
  if (!text || !words.length) return [{ text, match: false }];
  const re = new RegExp(`(${words.map(wordPattern).join('|')})`, 'giu');
  // split() with one capture group puts the matches at the odd indexes.
  return text
    .split(re)
    .map((part, i) => ({ text: part, match: i % 2 === 1 }))
    .filter((part) => part.text);
}
