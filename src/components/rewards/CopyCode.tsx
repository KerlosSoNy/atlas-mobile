import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/lib/theme';

/** Tap to copy a reward code, like the web `CopyCode` button: the icon turns into a check for 2 seconds. */
export function CopyCode({ code }: { code: string }) {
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
