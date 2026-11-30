import { I18nManager } from 'react-native';
import { isRTL, getLanguage, LanguageCode } from './core';

export * from './core';

/** Right-to-left layout for Arabic/Urdu. React Native applies it after a reload. */
export function applyDirection(code: LanguageCode = getLanguage()): boolean {
  const rtl = isRTL(code);
  if (I18nManager.isRTL !== rtl) {
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
    return true; // caller should reload the app
  }
  return false;
}
