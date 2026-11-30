import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Sunrise, Sun, CloudSun, Sunset, Moon } from 'lucide-react-native';
import { ChevronRight } from '@/components/ui/DirectionalIcons';
import { useApp } from '@/providers/AppProvider';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, space, touch } from '@/constants/layout';
import { PrayerName, PRAYER_DISPLAY_NAMES } from '@/utils/prayer-times';

export const PRAYER_ACCENT: Record<PrayerName, string> = {
  fajr: '#6B9E91',
  sunrise: '#C4A265',
  dhuhr: '#B8894F',
  asr: '#C4A265',
  maghrib: '#C47B65',
  isha: '#8B7BAF',
};

const ICONS: Record<PrayerName, typeof Sun> = {
  fajr: Sunrise,
  sunrise: Sun,
  dhuhr: CloudSun,
  asr: Sun,
  maghrib: Sunset,
  isha: Moon,
};

interface PrayerRowProps {
  name: PrayerName;
  time: string;
  isNext: boolean;
  isPast: boolean;
  onPress?: () => void;
  /** Replaces the chevron, e.g. an alert toggle. Rendered outside the row's press target. */
  trailing?: React.ReactNode;
  /** Shorter display-only row for the Home summary (the card itself is the tap target). */
  dense?: boolean;
}

/** One timetable row: tinted icon tile, name, time, optional chevron. Sunrise is
 * styled as a time marker, not a prayer. */
export default function PrayerRow({ name, time, isNext, isPast, onPress, trailing, dense }: PrayerRowProps) {
  const { theme } = useApp();
  const Icon = ICONS[name];
  const accent = PRAYER_ACCENT[name];
  const isSunrise = name === 'sunrise';
  const nameColor = isNext ? theme.accentText : isPast ? theme.textTertiary : theme.text;
  const timeColor = isNext ? theme.accentText : isPast ? theme.textTertiary : theme.textSecondary;

  const content = (
    <View style={[styles.row, dense && styles.rowDense, isNext && { backgroundColor: theme.active }]}>
      <View style={[styles.tile, dense && styles.tileDense, { backgroundColor: `${accent}1F` }]}>
        <Icon size={dense ? 16 : 18} color={isPast ? theme.textTertiary : accent} strokeWidth={1.8} />
      </View>
      <Text
        style={[styles.name, dense && styles.textDense, { color: nameColor }, isNext && styles.bold, isSunrise && styles.marker]}
      >
        {PRAYER_DISPLAY_NAMES[name]}
      </Text>
      <Text style={[styles.time, dense && styles.textDense, { color: timeColor }, isNext && styles.bold]}>{time}</Text>
      {onPress && !trailing ? <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.6} /> : null}
    </View>
  );

  const a11y = `${PRAYER_DISPLAY_NAMES[name]} ${time}${isNext ? ', next' : ''}`;
  if (trailing) {
    return (
      <View style={styles.withTrailing}>
        <View style={styles.flexRow} accessible accessibilityLabel={a11y}>{content}</View>
        {trailing}
      </View>
    );
  }
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={a11y}>
        {content}
      </View>
    );
  }
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={a11y}>
      {content}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center',
    gap: space.sm,
    minHeight: touch.min,
    paddingVertical: space.sm,
    paddingHorizontal: space.sm,
    borderRadius: radius.tile - 4,
  },
  rowDense: { minHeight: 38, paddingVertical: 4 },
  tileDense: { width: 34, height: 26, borderRadius: 8 },
  textDense: { fontSize: 15 },
  tile: { width: 40, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: fontFamily.system, flex: 1, fontSize: 16, fontWeight: fw.regular, letterSpacing: -0.2 },
  marker: { fontSize: 15 },
  time: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.regular, letterSpacing: -0.2, fontVariant: ['tabular-nums'], flexShrink: 0 },
  bold: { fontWeight: fw.bold },
  withTrailing: { flexDirection: 'row' as const, alignItems: 'center', gap: 4 },
  flexRow: { flex: 1 },
});
