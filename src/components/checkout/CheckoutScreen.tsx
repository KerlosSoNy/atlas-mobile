import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useGetCartQuery } from '@/redux/slices/CartSlice';
import { useGetPaymentMethodsQuery } from '@/redux/slices/PaymentSlice';
import { useGetAllBranchesQuery } from '@/redux/slices/BranchesSlice';
import { useGetAddressQuery, useGetDeliveryLocationsQuery } from '@/redux/slices/AddressesSlice';
import { useGetProfileQuery } from '@/redux/slices/ProfileSlice';
import { isAuthenticated } from '@/lib/sessionStorage';
import { splitCart } from '@/lib/cart';
import { getCartItemCopyType, type CopyType } from '@/lib/copyType';
import { useThemeColors } from '@/lib/theme';
import { useIsRTL } from '@/i18n/useIsRTL';
import { CheckoutBody } from './CheckoutBody';

type Props = { type?: CopyType; first?: CopyType };

/** Mobile port of the web AtlasCheckout page (`/check-out`). */
export function CheckoutScreen({ type, first = 'hard' }: Props) {
  const colors = useThemeColors();
  const isRTL = useIsRTL();
  const router = useRouter();
  const { t } = useTranslation('checkout');
  const { t: tCommon } = useTranslation('common');
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    isAuthenticated().then(setAuthenticated).catch(() => setAuthenticated(false));
  }, []);

  const cartQ = useGetCartQuery();
  const methodsQ = useGetPaymentMethodsQuery();
  const branchesQ = useGetAllBranchesQuery();
  const citiesQ = useGetDeliveryLocationsQuery();
  const addressesQ = useGetAddressQuery(undefined, { skip: !authenticated });
  const profileQ = useGetProfileQuery(undefined, { skip: !authenticated });

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const all = cartQ.data?.items ?? [];
  const group = type ? splitCart(all).find((c) => c.type === type)?.lines ?? [] : all;
  const twoStep = group.some((i) => getCartItemCopyType(i) === 'soft') && group.some((i) => getCartItemCopyType(i) === 'hard');
  const items = twoStep ? group.filter((i) => getCartItemCopyType(i) === first) : group;

  const pickupBranchId = (branchesQ.data ?? []).find((b) => b.can_pickup && b.is_active !== false)?.id ?? null;
  const customer = profileQ.data?.customer;
  const profile = customer ? { name: customer.name ?? '', email: customer.email ?? '', phone: customer.phone ?? '' } : undefined;

  const loading =
    authenticated === null ||
    cartQ.isLoading ||
    methodsQ.isLoading ||
    branchesQ.isLoading ||
    citiesQ.isLoading ||
    (authenticated && (addressesQ.isLoading || profileQ.isLoading));

  const pick = (next: CopyType) => router.replace({ pathname: '/check-out', params: { ...(type ? { type } : {}), first: next } });

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-page">
      <View className="flex-row items-center gap-3 px-4 py-3">
        <Pressable onPress={back} className="h-10 w-10 items-center justify-center rounded-full bg-surface" accessibilityRole="button" accessibilityLabel={t('back')}>
          <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={22} color={colors.ink} />
        </Pressable>
        <Text className="flex-1 text-lg font-bold text-ink">{t('title')}</Text>
        {items.length ? <Text className="text-sm text-muted">{t('items', { count: items.length })}</Text> : null}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : cartQ.isError || !cartQ.data ? (
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Text className="text-center text-muted">{tCommon('loadFailed')}</Text>
          <Pressable onPress={() => cartQ.refetch()} className="rounded-full bg-primary px-6 py-2">
            <Text className="font-semibold text-white">{tCommon('retry')}</Text>
          </Pressable>
        </View>
      ) : !items.length ? (
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Ionicons name="bag-outline" size={48} color={colors.muted} />
          <Text className="text-lg font-bold text-ink">{t('emptyTitle')}</Text>
          <Text className="text-center text-muted">{t('emptyText')}</Text>
          <Pressable onPress={() => router.replace('/')} className="rounded-full bg-primary px-6 py-2">
            <Text className="font-semibold text-white">{t('browse')}</Text>
          </Pressable>
        </View>
      ) : (
        <CheckoutBody
          key={`${type ?? 'all'}-${twoStep ? first : 'one'}`}
          cart={cartQ.data}
          items={items}
          methods={methodsQ.data?.methods ?? []}
          cities={citiesQ.data?.cities ?? []}
          addresses={addressesQ.data?.data ?? []}
          pickupBranchId={pickupBranchId}
          authenticated={!!authenticated}
          profile={profile}
          refetchCart={cartQ.refetch}
          step={twoStep ? { first, pick } : null}
        />
      )}
    </SafeAreaView>
  );
}
