import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { useAddFavoriteMutation, useGetFavoritesQuery, useRemoveFavoriteMutation } from '@/redux/slices/CustomerSlice';

/**
 * The signed-in customer's favourites, like the web's `useFavorites()`.
 * The list is fetched only when signed in. Unlike the web there is no sign-in
 * popup for guests: the heart is simply not shown (see FavoriteButton).
 */
export function useFavorites() {
  const { t } = useTranslation();
  const signedIn = useIsSignedIn() === true;
  const { data: ids = [], isLoading } = useGetFavoritesQuery(undefined, { skip: !signedIn });
  const [addFavorite, { isLoading: adding }] = useAddFavoriteMutation();
  const [removeFavorite, { isLoading: removing }] = useRemoveFavoriteMutation();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const isFavorite = useCallback((id: string) => ids.includes(id), [ids]);

  const toggle = useCallback(
    async (productId: string) => {
      if (!signedIn) return;
      setPendingId(productId);
      try {
        if (ids.includes(productId)) await removeFavorite(productId).unwrap();
        else await addFavorite(productId).unwrap();
      } catch {
        Alert.alert(t('common.favoriteFailed'));
      } finally {
        setPendingId(null);
      }
    },
    [signedIn, ids, addFavorite, removeFavorite, t],
  );

  return { signedIn, ids, isLoading, busy: adding || removing, pendingId, isFavorite, toggle };
}
