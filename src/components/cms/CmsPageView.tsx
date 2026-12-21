import React from 'react';
import { View } from 'react-native';
import type { CmsPage, CmsRow, CmsWidget, Lang, TcAttributeValue, TcProduct } from '@/lib/thecoins/types';
import { list, paragraphs, plain, str, type StatItem } from '@/lib/thecoins/cms';
import {
  attrLabel,
  distinct,
  isBook,
  isTeacher,
  localized,
  productsInCategory,
  productsWith,
  toBookCard,
  toStationeryCard,
  type CatalogIndex,
} from '@/lib/thecoins/catalog';
import { copyTypeFromName } from '@/lib/copyType';
import { subjectIcon } from '@/lib/thecoins/subjectIcons';
import { useGetVendorsQuery } from '@/redux/slices/CatalogSlice';
import type { SectionHeading } from './SectionHeader';
import { BookRail } from './BookRail';
import { StationeryRail } from './StationeryRail';
import { HeroBanner, type Slide } from './HeroBanner';
import { CategoriesGrid } from './CategoriesGrid';
import { SubjectsRow, type Bundle, type SubjectCard } from './SubjectsRow';
import { TeachersRow, type TeacherCard } from './TeachersRow';
import { FaqList, type Faq } from './FaqList';
import { TrustBar } from './TrustBar';
import { AboutHero, AppDownload, CompareSection, OurMessage, OurStory, PrintStore, Values } from './AboutSections';

// Mirrors atlas/src/components/cms/CmsHome.tsx: every section comes from the CMS page.

type Ctx = { idx: CatalogIndex; lang: Lang };

const isHeader = (w: CmsWidget) => w.widget_type === 'text-image' && str(w.variant) === 'section-header';
const variantOf = (ws: CmsWidget[], type: string, variant: string) =>
  ws.find((w) => w.widget_type === type && str(w.variant) === variant);
const stats = (w?: CmsWidget) => list<StatItem>(w?.items);
const labels = (w?: CmsWidget) => stats(w).map((s) => str(s.label)).filter(Boolean);

function toHeading(w?: CmsWidget): SectionHeading | undefined {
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

function toFaq(w: CmsWidget): Faq {
  const ctaText = str(w.ctaText);
  return {
    eyebrow: str(w.eyebrow) || undefined,
    title: str(w.title) || undefined,
    stillUnsure: str(w.stillUnsure) || undefined,
    cta: ctaText ? { label: ctaText, href: str(w.ctaUrl).replace(/^#$/, '') || '/help#contact' } : undefined,
    items: list<{ question?: string; answer?: string }>(w.items).map((i) => ({ question: str(i.question), answer: plain(i.answer) })),
  };
}

function toSlides(w: CmsWidget): Slide[] {
  return list<Record<string, unknown>>(w.cards).map((c, i) => ({
    id: `slide-${i}`,
    image: str(c.image),
    chip: str(c.badge),
    category: str(c.description),
    title: str(c.title),
    href: str(c.link) || '/shop',
  }));
}

function toSubject(key: string, v: TcAttributeValue, { idx, lang }: Ctx): SubjectCard {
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

function toBundle(w: CmsWidget, { idx, lang }: Ctx): Bundle | undefined {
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

function renderAboutRow(ws: CmsWidget[], heading: SectionHeading | undefined): React.ReactNode {
  const hero = variantOf(ws, 'text-image', 'about-hero');
  if (hero) return <AboutHero eyebrow={str(hero.eyebrow) || undefined} title={str(hero.title)} />;

  const timeline = variantOf(ws, 'stats-counter', 'timeline');
  if (timeline)
    return (
      <OurStory
        title={heading?.title || str(timeline.title)}
        steps={stats(timeline).map((s) => ({ year: str(s.prefix), title: str(s.label), text: str(s.value) }))}
      />
    );

  const values = variantOf(ws, 'stats-counter', 'values');
  if (values)
    return (
      <Values
        eyebrow={heading?.eyebrow}
        title={heading?.title || str(values.title)}
        cards={stats(values).map((s) => ({ icon: str(s.icon), title: str(s.label), text: str(s.value) }))}
      />
    );

  const app = variantOf(ws, 'text-image', 'app-download');
  if (app)
    return (
      <AppDownload
        chip={str(app.eyebrow) || undefined}
        title={str(app.title)}
        text={plain(app.content) || undefined}
        googlePlayUrl={str(app.googlePlayUrl)}
        appStoreUrl={str(app.appStoreUrl)}
      />
    );

  const message = variantOf(ws, 'text-image', 'our-message');
  if (message)
    return (
      <OurMessage
        title={str(message.title)}
        subtitle={str(message.subtitle) || undefined}
        paragraphs={paragraphs(message.content)}
        closing={str(message.closing) || undefined}
        signature={str(message.signature) || undefined}
      />
    );

  const compare = ws.filter((w) => w.widget_type === 'stats-counter' && str(w.variant) === 'compare');
  if (compare.length) {
    const parent = variantOf(ws, 'stats-counter', 'parent-pays');
    const faq = ws.find((w) => w.widget_type === 'faq-accordion');
    return (
      <CompareSection
        content={{
          title: heading?.title ?? '',
          subtitle: heading?.subtitle,
          columns: compare.map((w) => {
            const linkText = str(w.linkText);
            return {
              copyType: str(w.copyType) === 'hard' ? 'hard' : 'soft',
              title: str(w.title),
              browse: linkText ? { label: linkText, href: str(w.linkUrl) || '/shop' } : undefined,
              rows: stats(w).map((s) => ({ label: str(s.label), value: str(s.value) })),
            };
          }),
          parent: parent
            ? {
                eyebrow: str(parent.eyebrow) || undefined,
                title: str(parent.title),
                steps: labels(parent),
                cta: str(parent.ctaText) || undefined,
              }
            : undefined,
          faq: faq ? toFaq(faq) : undefined,
        }}
      />
    );
  }
  return null;
}

function StoreTeachers({ heading, ctx }: { heading?: SectionHeading; ctx: Ctx }) {
  const { data } = useGetVendorsQuery();
  const { idx, lang } = ctx;
  const teachers: TeacherCard[] = (data?.vendors ?? [])
    .filter(isTeacher)
    .sort((a, b) => (b.products_count ?? 0) - (a.products_count ?? 0))
    .slice(0, 6)
    .map((v) => {
      const mine = [...idx.items.values()].filter((p) => p.vendor?.id === v.id);
      // Books without a subject yet: their curriculum categories stand in, as on the web.
      const curricula = [
        ...new Set(
          mine
            .map((p) => (p.category_id ? idx.categories.get(p.category_id) : undefined))
            .filter((c): c is NonNullable<typeof c> => !!c && c.name.toLowerCase() !== 'uncategorized' && !copyTypeFromName(c.name))
            .map((c) => localized(c.name, c.translations, lang)),
        ),
      ];
      return {
        id: v.id,
        name: v.name,
        subject: distinct(mine, 'subject').map((s) => attrLabel(idx, 'subject', s, lang)).join(' · ') || curricula.slice(0, 3).join(', '),
        levels: distinct(mine, 'level').map((l) => attrLabel(idx, 'level', l, lang)).join(' · '),
        booksCount: v.products_count ?? 0,
        image: v.logo_url || null,
        href: `/teachers/${v.slug}`,
      };
    });
  if (!teachers.length) return null;
  return <TeachersRow heading={heading} teachers={teachers} />;
}

function Row({ row, ctx }: { row: CmsRow; ctx: Ctx }) {
  const { idx, lang } = ctx;
  const ws = row.columns.flatMap((c) => c.widgets ?? []);
  const header = ws.find(isHeader);
  const heading = toHeading(header);

  // TODO(mobile): the web row also shows a store-finder map; only the header and checklist are ported.
  if (variantOf(ws, 'map', 'store-finder')) {
    const checklist = variantOf(ws, 'stats-counter', 'checklist');
    return <PrintStore eyebrow={heading?.eyebrow} title={heading?.title ?? ''} subtitle={heading?.subtitle} steps={labels(checklist)} />;
  }

  const about = renderAboutRow(ws, heading);
  if (about) return <>{about}</>;

  const banners = ws.find((w) => w.widget_type === 'banners');
  if (banners) return <HeroBanner slides={toSlides(banners)} />;

  const products = ws.find(
    (w) => Array.isArray(w.data) && (w.widget_type === 'products-by-category' || w.widget_type === 'featured-products'),
  );
  const attribute = ws.find((w) => w.widget_type === 'product-attributes');
  const key = attribute ? str(attribute.attribute_name) : '';

  if (attribute && key !== 'teacher') {
    const values = list<TcAttributeValue>((attribute.data as { values?: unknown } | undefined)?.values);
    return (
      <SubjectsRow
        heading={heading}
        subjects={values.map((v) => toSubject(key, v, ctx))}
        bundle={products ? toBundle(products, ctx) : undefined}
      />
    );
  }

  if (products) {
    const items = list<TcProduct>(products.data);
    const books = items.filter((p) => isBook(p, idx));
    if (!books.length) return <StationeryRail heading={heading} items={items.map((p) => toStationeryCard(p, idx, lang))} />;
    const cards = books.map((p) => toBookCard(p, idx, lang));
    if (str(header?.cardBadge) === 'new') return <BookRail heading={heading} books={cards} badge="new" />;
    return <BookRail heading={heading} books={cards} />;
  }

  const grid = ws.find((w) => w.widget_type === 'categories-grid');
  if (grid) {
    const tiles = list<{ id: string; slug?: string; title?: string; translations?: unknown }>(grid.data).map((c) => {
      const cat = idx.categories.get(c.id);
      return {
        id: c.id,
        name: cat ? localized(cat.name, cat.translations, lang) : str(c.title),
        href: `/shop?curriculum=${c.slug || c.id}`,
        subjects: distinct(productsInCategory(idx, c.id), 'subject').length,
      };
    });
    return <CategoriesGrid heading={heading} tiles={tiles} />;
  }

  if (attribute) return <StoreTeachers heading={heading} ctx={ctx} />;

  const faq = ws.find((w) => w.widget_type === 'faq-accordion');
  if (faq) return <FaqList faq={toFaq(faq)} />;

  const features = variantOf(ws, 'stats-counter', 'features');
  if (features)
    return <TrustBar items={stats(features).map((s) => ({ icon: str(s.icon), title: str(s.label), description: str(s.value) }))} />;

  return null;
}

export function CmsPageView({ page, index, lang }: { page: CmsPage; index: CatalogIndex; lang: Lang }) {
  const ctx = { idx: index, lang };
  return (
    <View className="gap-8 pb-10">
      {page.rows.map((row) => (
        <Row key={row.row_id} row={row} ctx={ctx} />
      ))}
    </View>
  );
}
