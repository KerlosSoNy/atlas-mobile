import { copyTypeFromName } from '@/lib/copyType';
import { attrLabel, distinct, isTeacher, localized } from '@/lib/thecoins/catalog';
import { useGetVendorsQuery } from '@/redux/slices/CatalogSlice';
import type { SectionHeading } from './SectionHeader';
import { TeachersRow, type TeacherCard } from './TeachersRow';
import type { Ctx } from './cmsMappers';

export function StoreTeachers({ heading, ctx }: { heading?: SectionHeading; ctx: Ctx }) {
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
