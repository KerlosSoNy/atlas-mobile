/**
 * Soft copy (digital) / hard copy (printed) — ported from atlas/src/lib/copyType.ts.
 * Matching is by option name (English or Arabic). Lines with no copy-type option count as hard copy.
 */
export type CopyType = 'soft' | 'hard';
export const COPY_TYPES: CopyType[] = ['soft', 'hard'];

const FORMAT_PREFIX = /^\s*(soft|hard)\s*-?\s*copy\s*_\s*/i;

/** A product name without the store's "Soft Copy_" / "Hard Copy_" prefix. */
export const displayName = (name: string) => name.replace(FORMAT_PREFIX, '') || name;

const GROUP_NAME = /copy|format|version|sale option|نسخة|النسخة|نوع/i;
const SOFT_OPTION = /soft|digital|e-?book|pdf|إلكترون|الكترون|رقمي|رقمية/i;
const HARD_OPTION = /hard|print|paper|physical|ورقي|ورقية|مطبوع|مطبوعة/i;

export function copyTypeFromName(name: string | undefined | null): CopyType | null {
  if (!name) return null;
  if (SOFT_OPTION.test(name)) return 'soft';
  if (HARD_OPTION.test(name)) return 'hard';
  return null;
}

type LineGroup = { group_name?: string; options?: { name?: string }[] };

/** Which cart (soft / hard) a cart line belongs to. */
export function getCartItemCopyType(item: { variations?: LineGroup[] | null }): CopyType {
  const groups = item.variations ?? [];
  for (const group of groups) {
    for (const option of group.options ?? []) {
      const type = copyTypeFromName(option.name);
      if (type && (GROUP_NAME.test(group.group_name ?? '') || groups.length === 1)) return type;
    }
  }
  return 'hard';
}

/** `/cart/add` `variations`. */
export type CartVariations = { group_id: string; option_ids: string[] }[];
/** `/cart/add` object form of `modifiers`: option group id → chosen option. */
export type CartModifiers = Record<string, { id: string; name: string; price_modifier: number }>;

export const cartModifiers = (groupId: string, option: { id: string; name: string }, extra: number): CartModifiers => ({
  [groupId]: { id: option.id, name: option.name, price_modifier: extra },
});
