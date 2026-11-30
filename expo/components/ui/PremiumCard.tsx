import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Crown, Check, ArrowRight } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, space, touch } from '@/constants/layout';
import { PREMIUM_FEATURES } from '@/constants/premium';

/** In-flow Premium card (never floats over content). Lists only real entitlements. */
export default function PremiumCard({ onPress, style }: { onPress: () => void; style?: object }) {
  const { theme, isDark } = useApp();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: isDark ? 'rgba(196,162,101,0.10)' : '#FBF7EE', borderColor: isDark ? 'rgba(196,162,101,0.25)' : '#EFE3C8' },
        style,
      ]}
    >
      <View style={styles.head}>
        <Crown size={26} color={Colors.gold} strokeWidth={1.8} />
        <View style={styles.headText}>
          <Text style={[styles.kicker, { color: theme.textSecondary }]}>Upgrade to</Text>
          <Text style={[styles.title, { color: theme.goldText }]}>Premium</Text>
        </View>
      </View>
      <View style={styles.list}>
        {PREMIUM_FEATURES.slice(0, 3).map((f) => (
          <View key={f.key} style={styles.item}>
            <View style={[styles.check, { backgroundColor: theme.active }]}>
              <Check size={12} color={theme.accentText} strokeWidth={2.6} />
            </View>
            <Text style={[styles.itemText, { color: theme.text }]}>{f.short}</Text>
          </View>
        ))}
      </View>
      <TouchableOpacity
        style={[styles.cta, { backgroundColor: Colors.primaryFill }]}
        onPress={onPress}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="See Premium plans"
        testID="home-premium-cta"
      >
        <Text style={styles.ctaText}>See Premium</Text>
        <ArrowRight size={16} color="#fff" strokeWidth={2} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, borderWidth: 1, padding: space.lg, gap: space.md },
  head: { flexDirection: 'row' as const, alignItems: 'center', gap: space.md },
  headText: { flexShrink: 1 },
  kicker: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.medium },
  title: { fontFamily: fontFamily.system, fontSize: 22, fontWeight: fw.bold, letterSpacing: -0.4 },
  list: { gap: space.sm },
  item: { flexDirection: 'row' as const, alignItems: 'center', gap: space.sm },
  check: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  itemText: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, flexShrink: 1 },
  cta: {
    minHeight: touch.min,
    borderRadius: radius.pill,
    flexDirection: 'row' as const,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: space.lg,
    marginTop: 'auto',
  },
  ctaText: { fontFamily: fontFamily.system, color: '#fff', fontSize: 15, fontWeight: fw.semibold },
});
