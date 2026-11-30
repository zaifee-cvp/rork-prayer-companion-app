import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Crown } from 'lucide-react-native';
import { ChevronRight } from '@/components/ui/DirectionalIcons';
import { useApp } from '@/providers/AppProvider';
import { t } from '@/i18n';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, space, touch } from '@/constants/layout';

/** Slim in-flow Premium row (never floats over content). Opens the paywall. The
 * one-line summary matches real entitlements (constants/premium.ts); no price here. */
export default function PremiumCard({ onPress, style }: { onPress: () => void; style?: object }) {
  const { theme, isDark } = useApp();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        styles.card,
        { backgroundColor: isDark ? 'rgba(196,162,101,0.10)' : '#FBF7EE', borderColor: isDark ? 'rgba(196,162,101,0.25)' : '#EFE3C8' },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={t('premiumCard.premiumSeePlans')}
      testID="home-premium-cta"
    >
      <View style={[styles.icon, { backgroundColor: isDark ? 'rgba(196,162,101,0.16)' : '#F4EAD3' }]}>
        <Crown size={20} color={Colors.gold} strokeWidth={1.8} />
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, { color: theme.goldText }]}>{t('premium.row.title')}</Text>
        <Text style={[styles.sub, { color: theme.textSecondary }]}>{t('premium.row.sub')}</Text>
      </View>
      <Text style={[styles.cta, { color: theme.accentText }]}>{t('premium.row.cta')}</Text>
      <ChevronRight size={16} color={theme.accentText} strokeWidth={1.8} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row' as const,
    alignItems: 'center',
    gap: space.sm,
    minHeight: touch.min + 12,
    borderRadius: radius.card,
    borderWidth: 1,
    paddingVertical: space.sm,
    paddingLeft: space.md,
    paddingRight: space.sm,
  },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  title: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.bold },
  cta: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.semibold },
  sub: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.medium, marginTop: 1 },
});
