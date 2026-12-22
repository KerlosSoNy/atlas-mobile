import type { CmsWidget, Lang, TcAttributeValue, TcProduct } from '@/lib/thecoins/types';
import { list, plain, str, type StatItem } from '@/lib/thecoins/cms';
import { attrLabel, distinct, localized, productsWith, toBookCard, type CatalogIndex } from '@/lib/thecoins/catalog';
import { subjectIcon } from '@/lib/thecoins/subjectIcons';
import type { SectionHeading } from './SectionHeader';
import type { Slide } from './HeroBanner';
import type { Bundle, SubjectCard } from './SubjectsRow';
import type { Faq } from './FaqList';

// CMS widget -> view-model mappers. Mirrors atlas/src/components/cms/CmsHome.tsx.

export type Ctx = { idx: CatalogIndex; lang: Lang };

export const isHeader = (w: CmsWidget) => w.widget_type === 'text-image' && str(w.variant) === 'section-header';
export const variantOf = (ws: CmsWidget[], type: string, variant: string) =>
  ws.find((w) => w.widget_type === type && str(w.variant) === variant);
export const stats = (w?: CmsWidget) => list<StatItem>(w?.items);
export const labels = (w?: CmsWidget) => stats(w).map((s) => str(s.label)).filter(Boolean);

export function toHeading(w?: CmsWidget): SectionHeading | undefined {
  if (!w) return undefined;
  const linkText = str(w.linkText);
  const linkUrl = str(w.linkUrl);
  return {
    eyebrow: str(w.eyebrow) || undefined,
    title: str(w.title),
    subtitle: plain(w.content) || undefined,
    viewAll: linkText && linkUrl ? { href: linkUrl, label: linkText } : undefined,
  };
}

export function toFaq(w: CmsWidget): Faq {
  const ctaText = str(w.ctaText);
  return {
    eyebrow: str(w.eyebrow) || undefined,
    title: str(w.title) || undefined,
    stillUnsure: str(w.stillUnsure) || undefined,
    cta: ctaText ? { label: ctaText, href: str(w.ctaUrl).replace(/^#$/, '') || '/help#contact' } : undefined,
    items: list<{ question?: string; answer?: string }>(w.items).map((i) => ({ question: str(i.question), answer: plain(i.answer) })),
  };
}

export function toSlides(w: CmsWidget): Slide[] {
  return list<Record<string, unknown>>(w.cards).map((c, i) => ({
    id: `slide-${i}`,
    image: str(c.image),
    chip: str(c.badge),
    category: str(c.description),
    title: str(c.title),
    href: str(c.link) || '/shop',
  }));
}

export function toSubject(key: string, v: TcAttributeValue, { idx, lang }: Ctx): SubjectCard {
  const products = productsWith(idx, key, v);
  return {
    id: v.id,
    name: localized(v.value, v.translations, lang),
    href: `/shop?${key}=${encodeURIComponent(v.value)}`,
    icon: subjectIcon(v.value, v.image_url),
    syllabus: distinct(products, 'syllabus').join(' · '),
    levels: distinct(products, 'level').map((l) => attrLabel(idx, 'level', l, lang)),
  };
}

export function toBundle(w: CmsWidget, { idx, lang }: Ctx): Bundle | undefined {
  const books = list<TcProduct>(w.data).map((p) => toBookCard(p, idx, lang));
  if (books.length < 2) return undefined;
  const names = books.map((b) => b.title).join(' + ');
  return {
    title: str(w.title) || names,
    description: plain(w.content) || names,
    price: books.reduce((sum, b) => sum + (b.buy?.[0]?.price ?? b.price ?? 0), 0),
    items: books
      .filter((b) => b.buy?.[0])
      .map((b) => ({ product_id: b.id, modifiers: b.buy[0].modifiers, variations: b.buy[0].variations })),
  };
}
