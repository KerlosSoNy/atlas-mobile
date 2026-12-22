import { View } from 'react-native';
import type { CmsPage, Lang } from '@/lib/thecoins/types';
import type { CatalogIndex } from '@/lib/thecoins/catalog';
import { CmsRowView } from './CmsRowView';

// Mirrors atlas/src/components/cms/CmsHome.tsx: every section comes from the CMS page.

export function CmsPageView({ page, index, lang }: { page: CmsPage; index: CatalogIndex; lang: Lang }) {
  const ctx = { idx: index, lang };
  return (
    <View className="gap-8 pb-10">
      {page.rows.map((row) => (
        <CmsRowView key={row.row_id} row={row} ctx={ctx} />
      ))}
    </View>
  );
}
