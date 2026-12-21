// Minimal ICU MessageFormat for i18next: the locale files come from the web app (next-intl),
// so their strings use ICU syntax: {name}, {count, plural, =1 {...} one {# x} other {# xs}} and {v, select, a {...} other {...}}.
import type { Module } from 'i18next';

type Values = Record<string, unknown>;

/** Index of the brace that closes the one at `open`. */
function closing(s: string, open: number) {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}' && --depth === 0) return i;
  }
  return -1;
}

/** Parses "=1 {a} one {b} other {c}" into its options. */
function options(body: string) {
  const out: Record<string, string> = {};
  let i = 0;
  while (i < body.length) {
    const open = body.indexOf('{', i);
    if (open < 0) break;
    const key = body.slice(i, open).trim();
    const end = closing(body, open);
    if (end < 0) break;
    out[key] = body.slice(open + 1, end);
    i = end + 1;
  }
  return out;
}

/**
 * CLDR plural category. Hermes (Expo Go) may not ship Intl.PluralRules,
 * so en/ar rules are built in as a fallback.
 */
function pluralRule(n: number, lng: string): string {
  if (typeof Intl !== 'undefined' && typeof Intl.PluralRules === 'function') {
    return new Intl.PluralRules(lng).select(n);
  }
  const int = Number.isInteger(n);
  if (lng.startsWith('ar')) {
    if (n === 0) return 'zero';
    if (n === 1) return 'one';
    if (n === 2) return 'two';
    const mod = n % 100;
    if (int && mod >= 3 && mod <= 10) return 'few';
    if (int && mod >= 11 && mod <= 99) return 'many';
    return 'other';
  }
  return n === 1 && int ? 'one' : 'other';
}

export function formatIcu(message: string, values: Values, lng: string, pound?: string): string {
  let out = '';
  let i = 0;
  while (i < message.length) {
    const ch = message[i];
    if (ch === '#' && pound !== undefined) {
      out += pound;
      i++;
      continue;
    }
    if (ch !== '{') {
      out += ch;
      i++;
      continue;
    }
    const end = closing(message, i);
    if (end < 0) return out + message.slice(i);
    const inner = message.slice(i + 1, end);
    i = end + 1;
    const [name, kind, ...rest] = inner.split(',');
    const key = name.trim();
    const value = values[key];
    if (kind === undefined) {
      out += value === undefined || value === null ? `{${key}}` : String(value);
      continue;
    }
    const opts = options(rest.join(','));
    if (kind.trim() === 'plural') {
      const n = Number(value);
      const rule = Number.isFinite(n) ? pluralRule(n, lng) : 'other';
      const branch = opts[`=${n}`] ?? opts[rule] ?? opts.other ?? '';
      out += formatIcu(branch, values, lng, Number.isFinite(n) ? n.toLocaleString(lng) : String(value));
    } else {
      out += formatIcu(opts[String(value)] ?? opts.other ?? '', values, lng, pound);
    }
  }
  return out;
}

/** i18next format module: replaces i18next's own {{var}} interpolation with ICU. */
export const icuFormat = {
  type: 'i18nFormat',
  parse: (res: unknown, opts: Values | undefined, lng: string) => (typeof res === 'string' ? formatIcu(res, opts ?? {}, lng) : res),
} as unknown as Module;
