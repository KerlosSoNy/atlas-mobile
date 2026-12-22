import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFormatDate } from '@/lib/orders';
import type { LoyaltyTransaction } from '@/types';
import { fmt } from './rewardsTypes';
import { RewardsSection } from './RewardsSection';
import { RewardsTabs } from './RewardsTabs';

export function PointsActivity({ transactions }: { transactions: LoyaltyTransaction[] }) {
  const { t } = useTranslation('dashboard');
  const formatDate = useFormatDate();
  const [tab, setTab] = useState<'all' | 'earned' | 'spent'>('all');

  const earned = transactions.filter((tx) => tx.points >= 0);
  const spent = transactions.filter((tx) => tx.points < 0);
  const shown = tab === 'earned' ? earned : tab === 'spent' ? spent : transactions;

  return (
    <RewardsSection title={t('rewards.pointsActivity')}>
      <RewardsTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'all', label: t('rewards.tabs.all', { count: transactions.length }) },
          { key: 'earned', label: t('rewards.tabs.earned', { count: earned.length }) },
          { key: 'spent', label: t('rewards.tabs.spent', { count: spent.length }) },
        ]}
      />
      {shown.length === 0 ? (
        <Text className="py-6 text-center text-sm text-muted">{t('rewards.noActivity')}</Text>
      ) : (
        shown.map((tx, i) => (
          <View key={tx.id} className={`flex-row items-center gap-3 py-3 ${i ? 'border-t border-line' : ''}`}>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-ink" numberOfLines={2}>
                {tx.description || t(`rewards.activity.${tx.type}`)}
              </Text>
              <Text className="mt-0.5 text-xs text-muted">{formatDate(tx.created_at)}</Text>
            </View>
            <Text className={`text-sm font-bold ${tx.points >= 0 ? 'text-green' : 'text-primary'}`}>
              {tx.points >= 0 ? '+' : ''}
              {fmt(tx.points)} {t('rewards.pts')}
            </Text>
          </View>
        ))
      )}
    </RewardsSection>
  );
}
