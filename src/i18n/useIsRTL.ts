import { useTranslation } from 'react-i18next';

import { isRTLLanguage } from './i18n';

/** True while the app language is right to left. Re-renders when the language changes. */
export function useIsRTL(): boolean {
  const { i18n } = useTranslation();
  return isRTLLanguage(i18n.language);
}
