import React from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useGetCartQuery } from '@/redux/slices/CartSlice';
import { CartGroup } from '@/components/cart/CartGroup';
import { bookCount, parentMessage, splitCart } from '@/lib/cart';
import { useThemeColors } from '@/lib/theme';
import { useIsRTL } from '@/i18n/useIsRTL';

/** Cart screen: soft and hard carts, each with its own checkout (web CartDrawer). */
export default function CartScreen() {
  const colors = useThemeColors();
  const isRTL = useIsRTL();
  const { t } = useTranslation('nav', { keyPrefix: 'cartDrawer' });
  const { t: tNav } = useTranslation('nav');
  const { t: tCommon } = useTranslation('common');
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useGetCartQuery();
  const items = data?.items ?? [];
  const groups = splitCart(items);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const sendToParent = () => {
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(parentMessage(groups, t))}`).catch(() => {});
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-page">
      <View className="flex-row items-center gap-3 px-4 py-2">
        <Pressable accessibilityRole="button" accessibilityLabel={tNav('back')} onPress={back} className="h-10 w-10 items-center justify-center rounded-full bg-surface">
          <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={22} color={colors.ink} />
        </Pressable>
        <Text className="flex-1 text-lg font-bold text-ink">{t('title')}</Text>
        {items.length ? <Text className="text-sm text-muted">{t('count', { count: bookCount(items) })}</Text> : null}
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : isError ? (
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Text className="text-center text-muted">{tCommon('loadFailed')}</Text>
          <Pressable accessibilityRole="button" onPress={refetch} className="rounded-full bg-primary px-6 py-2">
            <Text className="font-semibold text-white">{tCommon('retry')}</Text>
          </Pressable>
        </View>
      ) : groups.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Ionicons name="bag-outline" size={48} color={colors.muted} />
          <Text className="text-center text-muted">{t('empty')}</Text>
        </View>
      ) : (
        <ScrollView contentContainerClassName="gap-4 px-4 pb-6">
          <Text className="text-sm text-muted">{t('description')}</Text>
          {groups.map((g) => <CartGroup key={g.type} group={g} alone={groups.length === 1} />)}
        </ScrollView>
      )}

      <SafeAreaView edges={['bottom']} className="gap-2 border-t border-line bg-background px-4 pt-3">
        {groups.length ? (
          <Pressable accessibilityRole="button" onPress={sendToParent} className="flex-row items-center justify-center gap-2 rounded-full border border-line py-3">
            <Ionicons name="logo-whatsapp" size={18} color={colors.ink} />
            <Text className="font-semibold text-ink">{t('sendToParent')}</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" onPress={() => router.replace('/')} className="mb-2 items-center rounded-full py-3">
          <Text className="font-semibold text-primary">{tNav('drawer.continueShopping')}</Text>
        </Pressable>
      </SafeAreaView>
    </SafeAreaView>
  );
}
