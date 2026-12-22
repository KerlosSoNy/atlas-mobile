import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { BackHeader } from '@/components/BackHeader';
import { setAppLanguage, type AppLanguage } from '@/i18n/i18n';
import { APP_THEMES, getSavedTheme, setAppTheme, useThemeColors, type AppTheme } from '@/lib/theme';

type Option<T extends string> = { value: T; label: string; icon?: keyof typeof Ionicons.glyphMap };

const THEME_ICONS: Record<AppTheme, keyof typeof Ionicons.glyphMap> = {
  system: 'phone-portrait-outline',
  light: 'sunny-outline',
  dark: 'moon-outline',
};

/** A card of radio rows; the selected row shows a check mark. */
function OptionGroup<T extends string>({ title, hint, options, selected, onSelect }: {
  title: string;
  hint?: string;
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  const colors = useThemeColors();

  return (
    <View className="gap-2">
      <Text className="px-1 text-sm font-semibold uppercase text-muted">{title}</Text>
      <View className="overflow-hidden rounded-2xl border border-line bg-background">
        {options.map((option, i) => {
          const active = option.value === selected;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              onPress={() => onSelect(option.value)}
              className={`flex-row items-center gap-3 px-4 py-4 ${i ? 'border-t border-line' : ''}`}
            >
              {option.icon ? <Ionicons name={option.icon} size={22} color={colors.primary} /> : null}
              <Text className="flex-1 text-start text-base font-semibold text-ink">{option.label}</Text>
              {active ? <Ionicons name="checkmark-circle" size={22} color={colors.primary} /> : null}
            </Pressable>
          );
        })}
      </View>
      {hint ? <Text className="px-1 text-sm text-muted">{hint}</Text> : null}
    </View>
  );
}

/** App settings (mobile only): theme and language. */
export default function SettingsScreen() {
  const { t, i18n } = useTranslation('dashboard');
  const [theme, setTheme] = useState<AppTheme>('system');
  const language: AppLanguage = i18n.language?.startsWith('ar') ? 'ar' : 'en';

  useEffect(() => {
    getSavedTheme().then(setTheme);
  }, []);

  const chooseTheme = (value: AppTheme) => {
    setTheme(value);
    setAppTheme(value);
  };

  const chooseLanguage = async (value: AppLanguage) => {
    if (value === language) return;
    const needsRestart = await setAppLanguage(value);
    if (needsRestart) {
      Alert.alert(t('settings.restartTitle'), t('settings.restartBody'));
    }
  };

  const themeOptions: Option<AppTheme>[] = APP_THEMES.map((value) => ({
    value,
    label: t(`settings.${value}`),
    icon: THEME_ICONS[value],
  }));

  const languageOptions: Option<AppLanguage>[] = [
    { value: 'en', label: t('settings.english') },
    { value: 'ar', label: t('settings.arabic') },
  ];

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <BackHeader title={t('settings.title')} />
      <ScrollView contentContainerClassName="gap-6 px-4 pb-10 pt-2">
        <OptionGroup
          title={t('settings.theme')}
          hint={t('settings.themeHint')}
          options={themeOptions}
          selected={theme}
          onSelect={chooseTheme}
        />
        <OptionGroup
          title={t('settings.language')}
          options={languageOptions}
          selected={language}
          onSelect={chooseLanguage}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
