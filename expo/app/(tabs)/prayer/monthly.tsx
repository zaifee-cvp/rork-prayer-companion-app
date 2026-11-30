import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight } from '@/components/ui/DirectionalIcons';
import { useApp } from '@/providers/AppProvider';
import { formatCityLabel } from '@/utils/location';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { screenPadding, space, touch } from '@/constants/layout';
import PremiumGate from '@/components/PremiumGate';
import SectionCard from '@/components/ui/SectionCard';
import { usePrayerTimesFor } from '@/hooks/usePrayerTimesFor';
import { firstOfMonth } from '@/utils/redesign-helpers';
import { formatTime, PrayerName } from '@/utils/prayer-times';

import { t } from '@/i18n';
const MONTH_COLS: { key: PrayerName; label: string }[] = [
  { key: 'fajr', label: 'Fajr' }, { key: 'dhuhr', label: 'Dhuhr' }, { key: 'asr', label: 'Asr' },
  { key: 'maghrib', label: 'Magh' }, { key: 'isha', label: 'Isha' },
];

/** Monthly timetable (Premium). Its own page so the Prayer tab fits one screen;
 * entitlement and the 3-row locked teaser are unchanged. */
export default function MonthlyTimetableScreen() {
  const { theme, settings, now, city } = useApp();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const calcFor = usePrayerTimesFor();
  const [monthOffset, setMonthOffset] = useState(0);

  // First of the target month, so stepping from the 31st never skips a month.
  const monthly = useMemo(() => {
    const first = firstOfMonth(now, monthOffset);
    const year = first.getFullYear();
    const month = first.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const rows = Array.from({ length: days }, (_, i) => {
      const date = new Date(year, month, i + 1, 12);
      return { day: i + 1, date, times: calcFor(date) };
    });
    return { label: first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), rows };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthOffset, calcFor, now.getMonth(), now.getFullYear()]);

  const todayKey = now.toDateString();

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + space.xs }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.navBtn} accessibilityRole="button" accessibilityLabel={t('monthly.back')} testID="monthly-back">
          <ChevronLeft size={24} color={theme.text} strokeWidth={2} />
        </TouchableOpacity>
        <View style={styles.headText}>
          <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">{t('monthly.monthlyTimetable')}</Text>
          <Text style={[styles.sub, { color: theme.textSecondary }]}>{formatCityLabel(city)}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + space.xxl }]} showsVerticalScrollIndicator={false}>
        <PremiumGate
          locked={!settings.isPremium}
          message={t('monthly.unlockTheMonthlyTimetable')}
          description={t('monthly.everyDaySPrayerTimes')}
        >
          <SectionCard>
            <View style={styles.monthNav}>
              <TouchableOpacity onPress={() => setMonthOffset((p) => p - 1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel={t('monthly.previousMonth')}>
                <ChevronLeft size={20} color={theme.accentText} strokeWidth={2} />
              </TouchableOpacity>
              <Text style={[styles.monthLabel, { color: theme.text }]}>{monthly.label}</Text>
              <TouchableOpacity onPress={() => setMonthOffset((p) => p + 1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel={t('monthly.nextMonth')}>
                <ChevronRight size={20} color={theme.accentText} strokeWidth={2} />
              </TouchableOpacity>
            </View>
            <View style={[styles.mRow, styles.mHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.mDay, styles.mHeadText, { color: theme.textSecondary }]} maxFontSizeMultiplier={1.3}>{t('monthly.day')}</Text>
              {MONTH_COLS.map((col) => (
                <Text key={col.key} style={[styles.mCell, styles.mHeadText, { color: theme.textSecondary }]} maxFontSizeMultiplier={1.3}>{col.label}</Text>
              ))}
            </View>
            {/* Locked: 3 teaser rows only, so the overlay sits on a compact card. */}
            {(settings.isPremium ? monthly.rows : monthly.rows.slice(0, 3)).map((row) => {
              const isToday = row.date.toDateString() === todayKey;
              return (
                <View key={row.day} style={[styles.mRow, isToday && { backgroundColor: theme.active, borderRadius: 8 }]}>
                  <Text style={[styles.mDay, { color: isToday ? theme.accentText : theme.text }, isToday && styles.bold]} maxFontSizeMultiplier={1.3}>{row.day}</Text>
                  {MONTH_COLS.map((col) => (
                    <Text key={col.key} style={[styles.mCell, { color: theme.textSecondary }]} maxFontSizeMultiplier={1.3}>
                      {formatTime(row.times[col.key], true)}
                    </Text>
                  ))}
                </View>
              );
            })}
          </SectionCard>
        </PremiumGate>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row' as const, alignItems: 'center', gap: space.xs, paddingHorizontal: space.sm, paddingBottom: space.sm },
  headText: { flex: 1 },
  title: { fontFamily: fontFamily.system, fontSize: 22, fontWeight: fw.bold, letterSpacing: -0.3 },
  sub: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, marginTop: 1 },
  scroll: { paddingHorizontal: screenPadding, paddingTop: space.sm },
  bold: { fontWeight: fw.bold },
  navBtn: { width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center' },
  monthNav: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between', marginBottom: space.sm },
  monthLabel: { fontFamily: fontFamily.system, fontSize: 16, fontWeight: fw.semibold, flexShrink: 1, textAlign: 'center' as const },
  mRow: { flexDirection: 'row' as const, alignItems: 'center', paddingVertical: 9 },
  mHeader: { borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 2 },
  mHeadText: { fontSize: 12, fontWeight: fw.semibold },
  mDay: { fontFamily: fontFamily.system, flex: 0.7, fontSize: 13, textAlign: 'center' as const },
  mCell: { fontFamily: fontFamily.system, flex: 1, fontSize: 13, textAlign: 'center' as const, fontVariant: ['tabular-nums'] },
});
