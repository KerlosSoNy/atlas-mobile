import { list, str } from '@/lib/thecoins/cms';
import type { CmsRow, TcAttributeValue, TcProduct } from '@/lib/thecoins/types';
import { distinct, isBook, localized, productsInCategory, toBookCard, toStationeryCard } from '@/lib/thecoins/catalog';
import { BookRail } from './BookRail';
import { StationeryRail } from './StationeryRail';
import { HeroBanner } from './HeroBanner';
import { CategoriesGrid } from './CategoriesGrid';
import { SubjectsRow } from './SubjectsRow';
import { FaqList } from './FaqList';
import { TrustBar } from './TrustBar';
import { PrintStore } from './AboutSections';
import { StoreTeachers } from './StoreTeachers';
import { renderAboutRow } from './renderAboutRow';
import { isHeader, labels, stats, toBundle, toFaq, toHeading, toSlides, toSubject, variantOf, type Ctx } from './cmsMappers';

export function CmsRowView({ row, ctx }: { row: CmsRow; ctx: Ctx }) {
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
