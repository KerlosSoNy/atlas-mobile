import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { SignedInScreen } from '@/components/dashboard/SignedInScreen';
import { useIsSignedIn } from '@/hooks/useIsSignedIn';
import { useFormatDate } from '@/lib/orders';
import {
  useGetCustomerTierQuery,
  useGetLoyaltyTransactionsQuery,
  useGetRewardsQuery,
} from '@/redux/slices/CustomerSlice';
import { useGetProfileQuery } from '@/redux/slices/ProfileSlice';
import type { CustomerTier, LoyaltyTransaction, Reward } from '@/types';
import { useThemeColors } from '@/lib/theme';

// The web reads `next_tier` and `gift_card.is_fully_used`; the hand-written types do not list them yet.
type TierWithNext = CustomerTier & { next_tier?: { name: string; min_points: number } | null };
type GiftCard = NonNullable<LoyaltyTransaction['gift_card']> & { is_fully_used?: boolean };

type Coupon = { id: string; title: string; code?: string | null; validUntil?: string | null; active: boolean };

const fmt = (n: number) => n.toLocaleString('en-US');

/** My Rewards: copy of the web `(dashboard)/profile/rewards` page (`components/dashboard/rewards.tsx`). */
export default function RewardsScreen() {
  const { t } = useTranslation('dashboard');
  return (
    <SignedInScreen title={t('rewards.title')}>
      <RewardsContent />
    </SignedInScreen>
  );
}

function RewardsContent() {
  const colors = useThemeColors();
  const signedIn = useIsSignedIn();
  const skip = signedIn !== true;

  const profile = useGetProfileQuery(undefined, { skip });
  const tier = useGetCustomerTierQuery(undefined, { skip });
  const txs = useGetLoyaltyTransactionsQuery(undefined, { skip });
  const rewards = useGetRewardsQuery(undefined, { skip });

  const points = (profile.data?.customer as { loyalty_points?: number } | undefined)?.loyalty_points ?? 0;
  const transactions = useMemo(() => txs.data ?? [], [txs.data]);

  const coupons = useMemo<Coupon[]>(
    () =>
      transactions
        .filter((tx) => tx.gift_card)
        .map((tx) => {
          const card = tx.gift_card as GiftCard;
          return {
            id: tx.id,
            title: card.name,
            code: card.code,
            validUntil: card.expires_at,
            active: card.status === 'active' && !card.is_fully_used,
          };
        }),
    [transactions],
  );

  const loading = profile.isLoading || txs.isLoading;
  const refreshing = profile.isFetching || txs.isFetching || tier.isFetching || rewards.isFetching;
  const refresh = () => {
    profile.refetch();
    txs.refetch();
    tier.refetch();
    rewards.refetch();
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerClassName="gap-4 p-4 pb-10"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
    >
      <PointsCard points={points} />
      <NextRewardProgress points={points} tier={tier.data as TierWithNext | null | undefined} rewards={rewards.data ?? []} />
      <PointsActivity transactions={transactions} />
      <RewardsActivity coupons={coupons} />
    </ScrollView>
  );
}

function PointsCard({ points }: { points: number }) {
  const { t } = useTranslation('dashboard');
  const colors = useThemeColors();
  return (
    <View className="rounded-2xl bg-ink p-5">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm text-background/80">{t('rewards.available')}</Text>
        <Ionicons name="gift-outline" size={22} color={colors.background} />
      </View>
      <Text className="mt-2 text-3xl font-bold text-background">
        {fmt(points)} <Text className="text-base font-medium">{t('rewards.pts')}</Text>
      </Text>
      <Text className="mt-2 text-sm text-background/80">{t('rewards.tagline')}</Text>
    </View>
  );
}

function NextRewardProgress({ points, tier, rewards }: { points: number; tier?: TierWithNext | null; rewards: Reward[] }) {
  const { t } = useTranslation('dashboard');

  let target: { label: string; at: number; pct: number } | null = null;
  if (tier?.next_tier) {
    target = { label: t('rewards.nextTier', { name: tier.next_tier.name }), at: tier.next_tier.min_points, pct: tier.progress_percentage };
  } else if (rewards.length) {
    const reward = rewards.find((r) => r.points_cost > points) ?? rewards[rewards.length - 1];
    target = { label: reward.name, at: reward.points_cost, pct: reward.points_cost ? (points / reward.points_cost) * 100 : 100 };
  }
  if (!target) return null;

  const away = Math.max(0, target.at - points);
  const pct = Math.min(100, Math.max(0, target.pct));

  return (
    <View className="rounded-2xl border border-line bg-background p-4">
      <Text className="text-sm text-ink">
        {t('rewards.next')} <Text className="font-bold text-primary">{target.label}</Text>
      </Text>
      <View className="mt-3 h-2 overflow-hidden rounded-full bg-line">
        <View className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </View>
      <Text className="mt-2 text-xs text-muted">
        {away ? t('rewards.away', { away: fmt(away), at: fmt(target.at) }) : t('rewards.unlocked')}
      </Text>
    </View>
  );
}

function Tabs<K extends string>({ tabs, active, onChange }: { tabs: { key: K; label: string }[]; active: K; onChange: (k: K) => void }) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {tabs.map((tab) => {
        const on = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(tab.key)}
            className={`rounded-full border px-3 py-1.5 ${on ? 'border-primary bg-primary' : 'border-line bg-background'}`}
          >
            <Text className={`text-sm font-medium ${on ? 'text-white' : 'text-ink'}`}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { t } = useTranslation('dashboard');
  return (
    <View className="gap-3 rounded-2xl border border-line bg-background p-4">
      <View>
        <Text className="text-lg font-bold text-ink">{title}</Text>
        <Text className="text-xs text-muted">{t('rewards.recentFirst')}</Text>
      </View>
      {children}
    </View>
  );
}

function PointsActivity({ transactions }: { transactions: LoyaltyTransaction[] }) {
  const { t } = useTranslation('dashboard');
  const formatDate = useFormatDate();
  const [tab, setTab] = useState<'all' | 'earned' | 'spent'>('all');

  const earned = transactions.filter((tx) => tx.points >= 0);
  const spent = transactions.filter((tx) => tx.points < 0);
  const shown = tab === 'earned' ? earned : tab === 'spent' ? spent : transactions;

  return (
    <Section title={t('rewards.pointsActivity')}>
      <Tabs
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
    </Section>
  );
}

function RewardsActivity({ coupons }: { coupons: Coupon[] }) {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const formatDate = useFormatDate();
  const [tab, setTab] = useState<'all' | 'active' | 'redeemed'>('all');

  const active = coupons.filter((c) => c.active);
  const redeemed = coupons.filter((c) => !c.active);
  const shown = tab === 'active' ? active : tab === 'redeemed' ? redeemed : coupons;

  return (
    <Section title={t('rewards.rewardsActivity')}>
      <Tabs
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
              <Ionicons name="ticket-outline" size={20} color={c.active ? '#FFFFFF' : colors.muted} />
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
    </Section>
  );
}

/** Tap to copy a reward code, like the web `CopyCode` button: the icon turns into a check for 2 seconds. */
function CopyCode({ code }: { code: string }) {
  const colors = useThemeColors();
  const { t } = useTranslation('dashboard');
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    let ok = false;
    try {
      ok = await Clipboard.setStringAsync(code);
    } catch {
      ok = false;
    }
    setState(ok ? 'copied' : 'failed');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2000);
  };

  return (
    <View className="mt-1 items-start">
      <Pressable
        onPress={copy}
        accessibilityRole="button"
        accessibilityLabel={t('rewards.copyCode', { code })}
        hitSlop={8}
        className="flex-row items-center gap-2"
      >
        <Text className="text-sm font-semibold text-primary">{t('rewards.code', { code })}</Text>
        <Ionicons name={state === 'copied' ? 'checkmark' : 'copy-outline'} size={18} color={colors.primary} />
      </Pressable>
      {state !== 'idle' ? (
        <Text accessibilityLiveRegion="polite" className={`mt-0.5 text-xs ${state === 'copied' ? 'text-muted' : 'text-primary'}`}>
          {t(state === 'copied' ? 'rewards.copied' : 'rewards.copyFailed')}
        </Text>
      ) : null}
    </View>
  );
}
