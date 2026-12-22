import { useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useFormatDate } from '@/lib/orders';
import { useThemeColors } from '@/lib/theme';
import type { Coupon } from './rewardsTypes';
import { CopyCode } from './CopyCode';
import { RewardsSection } from './RewardsSection';
import { RewardsTabs } from './RewardsTabs';

export function RewardsActivity({ coupons }: { coupons: Coupon[] }) {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const formatDate = useFormatDate();
  const [tab, setTab] = useState<'all' | 'active' | 'redeemed'>('all');

  const active = coupons.filter((c) => c.active);
  const redeemed = coupons.filter((c) => !c.active);
  const shown = tab === 'active' ? active : tab === 'redeemed' ? redeemed : coupons;

  return (
    <RewardsSection title={t('rewards.rewardsActivity')}>
      <RewardsTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'all', label: t('rewards.tabs.all', { count: coupons.length }) },
          { key: 'active', label: t('rewards.tabs.earned', { count: active.length }) },
          { key: 'redeemed', label: t('rewards.tabs.redeemed', { count: redeemed.length }) },
        ]}
      />
      {shown.length === 0 ? (
        <Text className="py-6 text-center text-sm text-muted">{t('rewards.noRewards')}</Text>
      ) : (
        shown.map((c) => (
          <View key={c.id} className={`flex-row items-start gap-3 rounded-xl p-3 ${c.active ? 'bg-red-soft' : 'bg-page'}`}>
            <View className={`h-10 w-10 items-center justify-center rounded-full ${c.active ? 'bg-primary' : 'bg-line'}`}>
              <Ionicons name="ticket-outline" size={20} color={c.active ? colors.onPrimary : colors.muted} />
            </View>
            <View className="flex-1">
              <Text className={`text-sm font-bold ${c.active ? 'text-ink' : 'text-muted'}`} numberOfLines={2}>
                {c.title}
              </Text>
              <Text className="mt-0.5 text-xs text-muted">
                {c.active
                  ? t('rewards.validUntil', {
                      date: formatDate(c.validUntil, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                    })
                  : t('rewards.redeemedLabel')}
              </Text>
              {c.code ? (
                <CopyCode code={c.code} />
              ) : (
                <Text className="mt-1 text-sm text-icon-muted">{t('rewards.noCode')}</Text>
              )}
            </View>
          </View>
        ))
      )}
    </RewardsSection>
  );
}
