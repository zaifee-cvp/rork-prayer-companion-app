import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Bell, Settings, MapPin, ChevronDown } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, space, touch, screenPadding } from '@/constants/layout';
import { HeaderDecor, MosqueLogo } from '@/components/home/HomeArt';

interface AppHeaderProps {
  topInset: number;
  onNotifications: () => void;
  onSettings: () => void;
  onLocation: () => void;
}

/** Home header: logo, app name, selected city, notification/settings buttons,
 * location picker pill, over a generic mosque-and-arches decoration. */
export default function AppHeader({ topInset, onNotifications, onSettings, onLocation }: AppHeaderProps) {
  const { theme, city } = useApp();
  const { width } = useWindowDimensions();
  const cityLabel = `${city.name}, ${city.country}`;

  return (
    <View style={[styles.root, { paddingTop: topInset + space.sm }]}>
      <View style={styles.decor} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <HeaderDecor width={width} height={150} color={theme.decor} />
      </View>

      <View style={styles.topRow}>
        <View style={styles.brand}>
          <MosqueLogo size={42} color={theme.accentText} />
          <View style={styles.brandText}>
            <Text style={[styles.name, { color: theme.text }]} accessibilityRole="header">Prayer Companion</Text>
            <Text style={[styles.city, { color: theme.textSecondary }]}>{city.name}</Text>
          </View>
        </View>
        <View style={styles.icons}>
          <TouchableOpacity onPress={onNotifications} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Notification settings">
            <Bell size={22} color={theme.text} strokeWidth={1.8} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onSettings} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Settings">
            <Settings size={22} color={theme.text} strokeWidth={1.8} />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        onPress={onLocation}
        activeOpacity={0.8}
        style={[styles.pill, { backgroundColor: theme.surface, shadowColor: theme.shadow }]}
        accessibilityRole="button"
        accessibilityLabel={`Location: ${cityLabel}. Change location`}
        testID="home-location"
      >
        <MapPin size={16} color={theme.accentText} strokeWidth={2} />
        <Text style={[styles.pillText, { color: theme.text }]}>{cityLabel}</Text>
        <ChevronDown size={16} color={theme.textSecondary} strokeWidth={2} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: screenPadding, paddingBottom: space.xl, minHeight: 150 },
  decor: { position: 'absolute' as const, right: 0, bottom: 0, left: 0, alignItems: 'flex-end' },
  topRow: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  brand: { flexDirection: 'row' as const, alignItems: 'center', gap: space.md, flexShrink: 1 },
  brandText: { flexShrink: 1 },
  name: { fontFamily: fontFamily.system, fontSize: 22, fontWeight: fw.bold, letterSpacing: -0.4 },
  city: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, marginTop: 1 },
  icons: { flexDirection: 'row' as const },
  iconBtn: { width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center' },
  pill: {
    marginTop: space.lg,
    alignSelf: 'flex-start',
    maxWidth: '100%',
    minHeight: 44,
    flexDirection: 'row' as const,
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 1,
  },
  pillText: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold, flexShrink: 1 },
});
