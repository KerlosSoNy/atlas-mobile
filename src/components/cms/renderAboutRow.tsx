import React from 'react';
import type { CmsWidget } from '@/lib/thecoins/types';
import { paragraphs, plain, str } from '@/lib/thecoins/cms';
import type { SectionHeading } from './SectionHeader';
import { AboutHero, AppDownload, CompareSection, OurMessage, OurStory, Values } from './AboutSections';
import { labels, stats, toFaq, variantOf } from './cmsMappers';

// About-page rows. Returns null when the row is not one of them.
export function renderAboutRow(ws: CmsWidget[], heading: SectionHeading | undefined): React.ReactNode {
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
