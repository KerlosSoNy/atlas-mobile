import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { type CopyType } from '@/lib/copyType';
import { useThemeColors } from '@/lib/theme';

export function StepNotice({ first, onPick }: { first: CopyType; onPick: (type: CopyType) => void }) {
  const colors = useThemeColors();
  const { t } = useTranslation('checkout', { keyPrefix: 'steps' });
  const soft = first === 'soft';
  return (
    <View className={`gap-2 rounded-lg border p-4 ${soft ? 'border-soft-copy/30 bg-soft-copy-bg' : 'border-line bg-hard-copy-bg'}`}>
      <Text className={`text-xs font-bold uppercase ${soft ? 'text-soft-copy' : 'text-hard-copy'}`}>{t('of', { step: 1 })}</Text>
      <Text className="text-base font-bold text-ink">{t(`${first}First.title1`)}</Text>
      <Text className="text-sm text-muted">{t(`${first}First.text1`)}</Text>
      <Text className="mt-1 text-xs font-semibold text-ink">{t('pickFirst')}</Text>
      <View className="flex-row rounded-lg border border-line bg-background p-1">
        {(['hard', 'soft'] as const).map((option) => {
          const selected = option === first;
          const on = option === 'soft' ? 'bg-soft-copy' : 'bg-ink';
          return (
            <Pressable
              key={option}
              onPress={() => !selected && onPick(option)}
              className={`h-10 flex-1 flex-row items-center justify-center gap-2 rounded-md ${selected ? on : ''}`}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Ionicons name={option === 'soft' ? 'flash' : 'car'} size={16} color={selected ? (option === 'soft' ? colors.onPrimary : colors.background) : colors.muted} />
              <Text className={`text-sm font-semibold ${selected ? (option === 'soft' ? 'text-white' : 'text-background') : 'text-muted'}`}>{t(option === 'soft' ? 'softOption' : 'hardOption')}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
