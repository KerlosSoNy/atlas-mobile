/**
 * Turns TheCoins products into the cards the app shows — ported from atlas/src/lib/thecoins/catalog.ts.
 * Web-only pieces (hrefs to Next routes, data/home types) are replaced by local types and expo-router paths.
 */
import { cartModifiers, COPY_TYPES, copyTypeFromName, displayName, type CartModifiers, type CartVariations, type CopyType } from '@/lib/copyType';
import { plain, unescapeHtml } from './cms';
import type { Lang, TcAttribute, TcAttributeValue, TcCategory, TcFullMenu, TcModifier, TcProduct, TcVendor, Translations } from './types';

export type FormatPrice = { format: CopyType; price: number; modifiers?: CartModifiers; variations?: CartVariations };

export type BookCard = {
  id: string;
  title: string;
  cover: string | null;
  boardLabel: string;
  level: string;
  formats: CopyType[];
  syllabus: string;
  edition: string;
  teacher: { name: string; avatar: string | null; slug?: string };
  price: number;
  /** Every format the book is sold in, with its cart option. */
  buy: FormatPrice[];
};

export type StationeryCard = {
  id: string;
  name: string;
  description: string;
  image: string | null;
  inStock: boolean;
  chips: string[];
  price: number;
};

export type CatalogIndex = {
  categories: Map<string, TcCategory>;
  slugs: Map<string, string>;
  items: Map<string, TcProduct>;
  modifiers: Map<string, TcModifier>;
  attributes: Map<string, Map<string, TcAttributeValue>>;
};

export const FORMAT_ATTRIBUTE = 'sale_option';

export const EMPTY_INDEX: CatalogIndex = {
  categories: new Map(), slugs: new Map(), items: new Map(), modifiers: new Map(), attributes: new Map(),
};

export function buildIndex(menu: TcFullMenu | undefined, attributes: TcAttribute[] = [], slugs: Record<string, string> = {}): CatalogIndex {
  if (!menu) return EMPTY_INDEX;
  return {
    slugs: new Map(Object.entries(slugs)),
    categories: new Map(menu.categories.map((c) => [c.id, c])),
    items: new Map(menu.items.map((p) => [p.id, p])),
    modifiers: new Map(menu.modifiers.map((m) => [m.id, m])),
    attributes: new Map(attributes.map((a) => [a.name, new Map(a.values.flatMap((v) => valueNames(v).map((n) => [n, v] as const)))])),
  };
}

export function valueNames(v: TcAttributeValue) {
  return [...new Set([v.value, ...Object.values(v.translations ?? {}).map((t) => t?.name)].filter((n): n is string => Boolean(n)))];
}

export function localized(name: string, translations: Translations | undefined, lang: Lang) {
  return unescapeHtml(translations?.[lang]?.name || translations?.[lang]?.label || name);
}

export function attr(p: TcProduct, key: string): string {
  const v = p.custom_attributes?.[key];
  return (Array.isArray(v) ? v[0] : v) ?? '';
}

export function attrLabel(idx: CatalogIndex, key: string, value: string, lang: Lang) {
  const v = idx.attributes.get(key)?.get(value);
  return v ? localized(value, v.translations, lang) : value;
}

export function formatPrices(p: TcProduct, idx: CatalogIndex): FormatPrice[] {
  const full = idx.items.get(p.id);
  const modifierGroups = p.modifiers
    ? p.modifiers.map((g) => ({ id: g.id, options: g.options, overrides: g.price_overrides }))
    : (full?.modifier_ids ?? []).map((id) => ({ id, options: idx.modifiers.get(id)?.options ?? [], overrides: full?.modifier_price_overrides }));
  const variationGroups = (p.variations ?? full?.variations ?? []).filter((g) => g.options.some((o) => copyTypeFromName(o.name)));
  const out: FormatPrice[] = [];
  const add = (fp: FormatPrice) => {
    if (!out.some((o) => o.format === fp.format)) out.push(fp);
  };
  for (const group of modifierGroups) {
    for (const option of group.options) {
      const format = copyTypeFromName(option.name);
      if (!format || !option.is_available) continue;
      const extra = group.overrides?.[option.id] ?? option.price_modifier ?? 0;
      add({ format, price: p.price + extra, modifiers: cartModifiers(group.id, option, extra) });
    }
  }
  for (const group of variationGroups) {
    for (const option of group.options) {
      const format = copyTypeFromName(option.name);
      if (!format || !option.is_available) continue;
      add({ format, price: p.price + (option.price_modifier ?? 0), variations: [{ group_id: group.id, option_ids: [option.id] }] });
    }
  }
  const hasOptions = variationGroups.length > 0 || modifierGroups.some((g) => g.options.some((o) => copyTypeFromName(o.name)));
  if (!hasOptions && categoryFormat(p, idx) === 'hard') add({ format: 'hard', price: p.price });
  return out.sort((a, b) => (a.format === b.format ? 0 : a.format === 'soft' ? -1 : 1));
}

export function bookFormats(p: TcProduct, idx: CatalogIndex): CopyType[] {
  const sold = formatPrices(p, idx).map((fp) => fp.format);
  if (sold.length) return sold;
  const option = p.custom_attributes?.[FORMAT_ATTRIBUTE] ?? [];
  const tagged = (Array.isArray(option) ? option : [option]).map(copyTypeFromName);
  if (tagged.some(Boolean)) return COPY_TYPES.filter((f) => tagged.includes(f));
  const filed = categoryFormat(p, idx);
  if (filed) return [filed];
  const named = [...(p.variations ?? idx.items.get(p.id)?.variations ?? []), ...(p.modifiers ?? [])].flatMap((g) => g.options.map((o) => copyTypeFromName(o.name)));
  return COPY_TYPES.filter((f) => named.includes(f));
}

const NAMED_FORMAT = /^\s*\(?\s*(soft|hard)\s*[-_]?\s*copy(?![a-z])/i;

export function categoryFormat(p: TcProduct, idx: CatalogIndex): CopyType | null {
  let c = categoryOf(p, idx);
  while (c?.parent_category_id && idx.categories.has(c.parent_category_id)) c = idx.categories.get(c.parent_category_id);
  if (c && !c.parent_category_id) {
    const filed = copyTypeFromName(c.name);
    if (filed) return filed;
  }
  const prefix = p.name.match(NAMED_FORMAT);
  return prefix ? copyTypeFromName(prefix[1]) : null;
}

export { displayName };

export const isBook = (p: TcProduct, idx: CatalogIndex) => bookFormats(p, idx).length > 0;

function categoryOf(p: TcProduct, idx: CatalogIndex) {
  const id = p.category_id ?? idx.items.get(p.id)?.category_id;
  return id ? idx.categories.get(id) : undefined;
}

/** The store's own vendor; every other vendor is a teacher. */
const SHOP_VENDOR = 'atlas-books-1';
export const isTeacher = (v: Pick<TcVendor, 'slug'>) => v.slug !== SHOP_VENDOR;

export function teacherOf(p: TcProduct, idx: CatalogIndex) {
  const vendor = p.vendor ?? idx.items.get(p.id)?.vendor;
  return vendor && isTeacher(vendor) ? vendor : null;
}

export function toBookCard(p: TcProduct, idx: CatalogIndex, lang: Lang): BookCard {
  const category = categoryOf(p, idx);
  const teacher = teacherOf(p, idx);
  const level = attr(p, 'level');
  return {
    id: p.id,
    title: displayName(localized(p.name, p.translations, lang)),
    cover: p.image_url,
    boardLabel: category ? localized(category.name, category.translations, lang) : unescapeHtml(p.category_name ?? ''),
    level: level ? attrLabel(idx, 'level', level, lang) : '',
    formats: bookFormats(p, idx),
    syllabus: attr(p, 'syllabus'),
    edition: attr(p, 'edition'),
    teacher: { name: teacher?.name ?? '', avatar: teacher?.logo_url ?? null, slug: teacher?.slug },
    price: p.price,
    buy: formatPrices(p, idx),
  };
}

export function toStationeryCard(p: TcProduct, idx: CatalogIndex, lang: Lang): StationeryCard {
  const category = categoryOf(p, idx);
  const brand = attr(p, 'brand');
  return {
    id: p.id,
    name: localized(p.name, p.translations, lang),
    description: plain(p.description),
    image: p.image_url,
    inStock: p.is_available && (!p.track_inventory || (p.stock_quantity ?? 0) > 0),
    chips: [
      category ? localized(category.name, category.translations, lang) : unescapeHtml(p.category_name ?? ''),
      brand ? attrLabel(idx, 'brand', brand, lang) : '',
    ].filter(Boolean),
    price: p.price,
  };
}

export function productsInCategory(idx: CatalogIndex, categoryId: string) {
  const inTree = (id: string | null | undefined): boolean => {
    for (let c = id ? idx.categories.get(id) : undefined; c; c = c.parent_category_id ? idx.categories.get(c.parent_category_id) : undefined) {
      if (c.id === categoryId) return true;
    }
    return false;
  };
  return [...idx.items.values()].filter((p) => p.is_available && inTree(p.category_id));
}

/** The distinct non-empty values of one product attribute. */
export function distinct(products: TcProduct[], key: string) {
  return [...new Set(products.map((p) => attr(p, key)).filter(Boolean))];
}

/** The available products whose `key` attribute is one of the value's names (any language). */
export function productsWith(idx: CatalogIndex, key: string, value: TcAttributeValue) {
  const names = new Set(valueNames(value));
  return [...idx.items.values()].filter((p) => p.is_available && names.has(attr(p, key)));
}
