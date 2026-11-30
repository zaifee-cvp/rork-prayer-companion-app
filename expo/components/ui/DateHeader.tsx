import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CalendarDays } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { formatHijriDate, HijriDate } from '@/utils/hijri';

interface DateHeaderProps {
  date: Date;
  hijri: HijriDate;
}

/** Gregorian and Hijri date pair with a calendar icon. Wraps instead of shrinking. */
export default function DateHeader({ date, hijri }: DateHeaderProps) {
  const { theme } = useApp();
  const greg = date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  const hijriText = formatHijriDate(hijri);
  return (
    <View style={styles.root} accessible accessibilityLabel={`${greg}, ${hijriText}`}>
      <View style={[styles.icon, { backgroundColor: theme.active }]}>
        <CalendarDays size={16} color={theme.accentText} strokeWidth={1.8} />
      </View>
      <View style={styles.text}>
        <Text style={[styles.greg, { color: theme.text }]}>{greg}</Text>
        <Text style={[styles.hijri, { color: theme.textSecondary }]}>{hijriText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row' as const, alignItems: 'center', gap: 8, flexShrink: 1 },
  icon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  text: { flexShrink: 1 },
  greg: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.semibold },
  hijri: { fontFamily: fontFamily.system, fontSize: 12, fontWeight: fw.regular, marginTop: 1 },
});
