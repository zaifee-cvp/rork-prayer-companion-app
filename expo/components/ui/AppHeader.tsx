import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Bell, Settings, MapPin, ChevronDown } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import { formatCityLabel } from '@/utils/location';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { space, touch, screenPadding } from '@/constants/layout';
import { HeaderDecor, MosqueLogo } from '@/components/home/HomeArt';

import { t } from '@/i18n';
interface AppHeaderProps {
  topInset: number;
  onNotifications: () => void;
  onSettings: () => void;
  onLocation: () => void;
}

/** Home header in one row: logo, app name with the selected city underneath (tap to
 * change location), notification/settings buttons, over a generic mosque-and-arches
 * decoration. Kept to one row so Home fits a phone screen without scrolling. */
export default function AppHeader({ topInset, onNotifications, onSettings, onLocation }: AppHeaderProps) {
  const { theme, city } = useApp();
  const { width } = useWindowDimensions();
  const cityLabel = formatCityLabel(city);

  return (
    <View style={[styles.root, { paddingTop: topInset + space.xs }]}>
      <View style={styles.decor} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <HeaderDecor width={width} height={96} color={theme.decor} />
      </View>

      <View style={styles.topRow}>
        <View style={styles.brand}>
          <MosqueLogo size={36} color={theme.accentText} />
          <View style={styles.brandText}>
            <Text style={[styles.name, { color: theme.text }]} accessibilityRole="header">{t('appHeader.prayerCompanion')}</Text>
            <TouchableOpacity
              onPress={onLocation}
              activeOpacity={0.7}
              style={styles.cityBtn}
              hitSlop={{ top: 10, bottom: 10, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel={`Location: ${cityLabel}. Change location`}
              testID="home-location"
            >
              <MapPin size={14} color={theme.accentText} strokeWidth={2} />
              <Text style={[styles.city, { color: theme.textSecondary }]}>{city.name}</Text>
              <ChevronDown size={14} color={theme.textSecondary} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.icons}>
          <TouchableOpacity onPress={onNotifications} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel={t('appHeader.notificationSettings')}>
            <Bell size={22} color={theme.text} strokeWidth={1.8} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onSettings} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel={t('appHeader.settings')}>
            <Settings size={22} color={theme.text} strokeWidth={1.8} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: screenPadding, paddingBottom: space.md },
  decor: { position: 'absolute' as const, right: 0, bottom: 0, left: 0, alignItems: 'flex-end' },
  topRow: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  brand: { flexDirection: 'row' as const, alignItems: 'center', gap: space.md, flexShrink: 1 },
  brandText: { flexShrink: 1 },
  name: { fontFamily: fontFamily.system, fontSize: 19, fontWeight: fw.bold, letterSpacing: -0.3 },
  cityBtn: { flexDirection: 'row' as const, alignItems: 'center', gap: 4, minHeight: 28, alignSelf: 'flex-start' },
  city: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.medium, flexShrink: 1 },
  icons: { flexDirection: 'row' as const },
  iconBtn: { width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center' },
});
