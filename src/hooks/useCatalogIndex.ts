// Atlas Mobile - the catalog index (menu + attributes + category slugs), as the web's getCatalogIndex builds it.
import { useMemo } from 'react';
import { buildIndex, EMPTY_INDEX, type CatalogIndex } from '@/lib/thecoins/catalog';
import {
  useGetCategorySlugsQuery,
  useGetFullMenuQuery,
  useGetProductAttributesQuery,
} from '@/redux/slices/CatalogSlice';

export function useCatalogIndex(): { index: CatalogIndex; isLoading: boolean; isError: boolean; refetch: () => void } {
  const menu = useGetFullMenuQuery();
  const attributes = useGetProductAttributesQuery();
  const slugs = useGetCategorySlugsQuery();
  const index = useMemo(
    () => (menu.data ? buildIndex(menu.data, attributes.data, slugs.data) : EMPTY_INDEX),
    [menu.data, attributes.data, slugs.data],
  );
  return {
    index,
    isLoading: menu.isLoading,
    isError: menu.isError,
    refetch: () => {
      menu.refetch();
      attributes.refetch();
      slugs.refetch();
    },
  };
}
