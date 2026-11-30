import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Compass } from 'lucide-react-native';
import { useIsFocused } from '@react-navigation/native';
import { useApp } from '@/providers/AppProvider';
import Colors from '@/constants/colors';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, space } from '@/constants/layout';
import { useCompassHeading } from '@/hooks/useCompassHeading';
import { calculateQiblaDirection } from '@/utils/qibla';
import MiniQiblaCompass from '@/components/home/MiniQiblaCompass';
import { accuracyLabel, turnInstruction } from '@/components/ui/qibla-status';

/** Home Qibla summary: real bearing for the selected city, live mini compass while Home is focused. */
export default function QiblaSummaryCard({ onPress, style }: { onPress: () => void; style?: object }) {
  const { theme, isDark, city } = useApp();
  const focused = useIsFocused();
  const { heading, error, accuracy } = useCompassHeading(focused, city.declination);
  const qiblaAngle = useMemo(() => calculateQiblaDirection(city.lat, city.lng), [city.lat, city.lng]);
  const turn = turnInstruction(qiblaAngle, heading);

  const status = heading === null
    ? error ? 'Compass unavailable' : 'Starting compass…'
    : accuracyLabel(accuracy);
  const statusColor = heading === null ? theme.textSecondary : accuracy === 'high' ? theme.accentText : accuracy === 'medium' ? theme.goldText : theme.dangerText;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.card, { backgroundColor: theme.surface, shadowColor: theme.shadow }, style]}
      accessibilityRole="button"
      accessibilityLabel={`Qibla direction ${qiblaAngle.toFixed(0)} degrees from north. ${turn ? turn.text + '.' : ''} ${status}. Open Qibla compass`}
      testID="home-qibla-card"
    >
      <View style={styles.head}>
        <Compass size={18} color={theme.accentText} strokeWidth={1.8} />
        <Text style={[styles.title, { color: theme.text }]}>Qibla Direction</Text>
      </View>
      <Text style={[styles.bearing, { color: theme.text }]}>
        {qiblaAngle.toFixed(1)}°
        <Text style={[styles.sub, { color: theme.textSecondary }]}> from north</Text>
      </Text>
      {turn ? (
        <Text style={[styles.turn, { color: turn.aligned ? theme.accentText : theme.textSecondary }]}>{turn.text}</Text>
      ) : null}
      <View style={styles.compass} importantForAccessibility="no-hide-descendants">
        <MiniQiblaCompass size={150} qiblaAngle={qiblaAngle} heading={heading} isDark={isDark} accent={Colors.primary} />
      </View>
      <View style={[styles.chip, { backgroundColor: theme.active }]}>
        <View style={[styles.dot, { backgroundColor: statusColor }]} />
        <Text style={[styles.chipText, { color: statusColor }]}>{status}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    padding: space.lg,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 2,
  },
  head: { flexDirection: 'row' as const, alignItems: 'center', gap: 8 },
  title: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold, flexShrink: 1 },
  bearing: { fontFamily: fontFamily.system, fontSize: 26, fontWeight: fw.bold, letterSpacing: -0.5, marginTop: 6 },
  sub: { fontSize: 13, fontWeight: fw.regular, letterSpacing: 0 },
  turn: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.semibold, marginTop: 2 },
  compass: { alignItems: 'center', marginVertical: space.sm },
  chip: { flexDirection: 'row' as const, alignItems: 'center', alignSelf: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  dot: { width: 7, height: 7, borderRadius: 4 },
  chipText: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.semibold },
});
