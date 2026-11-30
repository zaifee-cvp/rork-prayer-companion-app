import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Bell, BellOff, SlidersHorizontal } from 'lucide-react-native';
import { useApp } from '@/providers/AppProvider';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, screenPadding, space, touch } from '@/constants/layout';
import PremiumGate from '@/components/PremiumGate';
import PrayerHero from '@/components/ui/PrayerHero';
import SectionCard from '@/components/ui/SectionCard';
import PrayerRow from '@/components/ui/PrayerRow';
import { useUpcomingPrayer } from '@/hooks/useUpcomingPrayer';
import { useOffsetForDate } from '@/hooks/useOffsetForDate';
import { gregorianToHijri, formatHijriDate } from '@/utils/hijri';
import { firstOfMonth } from '@/utils/redesign-helpers';
import {
  formatTime,
  PRAYER_DISPLAY_NAMES,
  PrayerName,
  calculatePrayerTimes,
  CALCULATION_METHODS,
} from '@/utils/prayer-times';

const PRAYER_LIST: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const MONTH_COLS: { key: PrayerName; label: string }[] = [
  { key: 'fajr', label: 'Fajr' }, { key: 'dhuhr', label: 'Dhuhr' }, { key: 'asr', label: 'Asr' },
  { key: 'maghrib', label: 'Magh' }, { key: 'isha', label: 'Isha' },
];

export default function PrayerScreen() {
  const { theme, settings, updateSettings, prayerTimes, now, city } = useApp();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const upcoming = useUpcomingPrayer();
  const offsetFor = useOffsetForDate();
  const [dayOffset, setDayOffset] = useState(0);
  const [monthOffset, setMonthOffset] = useState(0);

  const calcFor = useCallback(
    (date: Date) =>
      calculatePrayerTimes(
        date, city.lat, city.lng, offsetFor(date),
        settings.calculationMethod, settings.madhab, settings.adjustments, settings.highLatRule,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [city, offsetFor, settings.calculationMethod, settings.madhab, settings.highLatRule, JSON.stringify(settings.adjustments)],
  );

  // Selected day (today uses the app's own times so the list always matches Home).
  const selectedDate = useMemo(
    () => new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, 12),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dayOffset, now.toDateString()],
  );
  const dayTimes = useMemo(() => (dayOffset === 0 ? prayerTimes : calcFor(selectedDate)), [dayOffset, prayerTimes, calcFor, selectedDate]);
  const dayHijri = useMemo(() => formatHijriDate(gregorianToHijri(selectedDate)), [selectedDate]);
  const dayLabel = dayOffset === 0 ? 'Today' : dayOffset === 1 ? 'Tomorrow' : dayOffset === -1 ? 'Yesterday'
    : selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
  const dayDate = selectedDate.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });

  // Monthly: first of the target month, so stepping from the 31st never skips a month.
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

  // Alerts: same rule as Settings (free plan = 1 prayer; Premium = all five).
  const enabled: PrayerName[] = settings.enabledNotificationPrayers || [];
  const toggleAlert = (name: PrayerName) => {
    const isOn = enabled.includes(name);
    if (!isOn && !settings.isPremium && enabled.length >= 1) {
      router.push('/paywall' as any);
      return;
    }
    const updated = isOn ? enabled.filter((p) => p !== name) : [...enabled, name];
    updateSettings({ enabledNotificationPrayers: updated, enabledNotificationPrayer: updated.length > 0 ? updated[0] : null });
  };

  const methodName = CALCULATION_METHODS[settings.calculationMethod]?.name ?? settings.calculationMethod;
  const todayKey = now.toDateString();

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.scroll, { paddingTop: insets.top + space.md }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">Prayer Times</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{city.name}, {city.country}</Text>

      {upcoming && (
        <PrayerHero
          compact
          label={upcoming.isTomorrow ? 'Next Prayer · Tomorrow' : 'Next Prayer'}
          title={PRAYER_DISPLAY_NAMES[upcoming.name]}
          timeLabel={formatTime(upcoming.time, settings.use24hFormat)}
          countdown={upcoming.countdown}
          progress={upcoming.progress}
        />
      )}

      <SectionCard>
        <View style={styles.dayNav}>
          <TouchableOpacity onPress={() => setDayOffset((d) => d - 1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel="Previous day">
            <ChevronLeft size={22} color={theme.accentText} strokeWidth={2} />
          </TouchableOpacity>
          <View style={styles.dayText} accessible accessibilityLabel={`${dayLabel}, ${dayDate}, ${dayHijri}`}>
            <Text style={[styles.dayLabel, { color: theme.text }]}>{dayLabel}</Text>
            <Text style={[styles.daySub, { color: theme.textSecondary }]}>{dayDate}</Text>
            <Text style={[styles.daySub, { color: theme.textSecondary }]}>{dayHijri}</Text>
          </View>
          <TouchableOpacity onPress={() => setDayOffset((d) => d + 1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel="Next day">
            <ChevronRight size={22} color={theme.accentText} strokeWidth={2} />
          </TouchableOpacity>
        </View>
        {dayOffset !== 0 && (
          <TouchableOpacity onPress={() => setDayOffset(0)} style={[styles.todayBtn, { backgroundColor: theme.active }]} accessibilityRole="button">
            <Text style={[styles.todayText, { color: theme.accentText }]}>Back to today</Text>
          </TouchableOpacity>
        )}

        <View style={styles.rows}>
          {PRAYER_LIST.map((name) => {
            const isToday = dayOffset === 0;
            const isNext = isToday && !upcoming?.isTomorrow && upcoming?.name === name;
            const canAlert = name !== 'sunrise';
            const on = enabled.includes(name);
            return (
              <PrayerRow
                key={name}
                name={name}
                time={formatTime(dayTimes[name], settings.use24hFormat)}
                isNext={isNext}
                isPast={isToday ? dayTimes[name] < now && !isNext : dayOffset < 0}
                trailing={
                  canAlert ? (
                    <TouchableOpacity
                      onPress={() => toggleAlert(name)}
                      style={styles.bellBtn}
                      accessibilityRole="switch"
                      accessibilityState={{ checked: on }}
                      accessibilityLabel={`${PRAYER_DISPLAY_NAMES[name]} alert`}
                      testID={`alert-${name}`}
                    >
                      {on ? <Bell size={20} color={theme.accentText} strokeWidth={2} fill={theme.active} /> : <BellOff size={20} color={theme.textTertiary} strokeWidth={1.8} />}
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.bellBtn} />
                  )
                }
              />
            );
          })}
        </View>
        <Text style={[styles.note, { color: theme.textSecondary }]}>
          {enabled.length === 0
            ? 'Tap a bell to get an alert at that prayer time.'
            : `Alerts on: ${enabled.map((p) => PRAYER_DISPLAY_NAMES[p]).join(', ')}.`}
          {!settings.isPremium ? ' The free plan includes 1 prayer alert.' : ''}
        </Text>
      </SectionCard>

      <TouchableOpacity
        onPress={() => router.push('/more' as any)}
        style={[styles.methodRow, { backgroundColor: theme.surface, shadowColor: theme.shadow }]}
        accessibilityRole="button"
        accessibilityLabel={`Calculation: ${methodName}, ${settings.madhab === 'hanafi' ? 'Hanafi' : "Shafi'i"} Asr. Change in settings`}
      >
        <SlidersHorizontal size={18} color={theme.accentText} strokeWidth={1.8} />
        <View style={styles.flex}>
          <Text style={[styles.methodTitle, { color: theme.text }]}>{methodName}</Text>
          <Text style={[styles.daySub, { color: theme.textSecondary }]}>
            Asr: {settings.madhab === 'hanafi' ? 'Hanafi' : "Shafi'i"} · Change in Settings
          </Text>
        </View>
        <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.6} />
      </TouchableOpacity>

      <PremiumGate
        locked={!settings.isPremium}
        message="Unlock the monthly timetable"
        description="Every day's prayer times for the whole month, at a glance."
      >
        <SectionCard>
          <View style={styles.monthHead}>
            <Text style={[styles.monthTitle, { color: theme.text }]} accessibilityRole="header">Monthly Timetable</Text>
            <View style={styles.monthNav}>
              <TouchableOpacity onPress={() => setMonthOffset((p) => p - 1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel="Previous month">
                <ChevronLeft size={20} color={theme.accentText} strokeWidth={2} />
              </TouchableOpacity>
              <Text style={[styles.monthLabel, { color: theme.text }]}>{monthly.label}</Text>
              <TouchableOpacity onPress={() => setMonthOffset((p) => p + 1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel="Next month">
                <ChevronRight size={20} color={theme.accentText} strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={[styles.mRow, styles.mHeader, { borderBottomColor: theme.border }]}>
            <Text style={[styles.mDay, styles.mHeadText, { color: theme.textSecondary }]} maxFontSizeMultiplier={1.3}>Day</Text>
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
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: screenPadding, paddingBottom: space.xxl, gap: space.lg },
  flex: { flex: 1 },
  bold: { fontWeight: fw.bold },
  title: { fontFamily: fontFamily.system, fontSize: 28, fontWeight: fw.bold, letterSpacing: -0.4 },
  subtitle: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, marginTop: -space.md },
  dayNav: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between' },
  navBtn: { width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center' },
  dayText: { flex: 1, alignItems: 'center' },
  dayLabel: { fontFamily: fontFamily.system, fontSize: 18, fontWeight: fw.bold },
  daySub: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, marginTop: 1, textAlign: 'center' as const },
  todayBtn: { alignSelf: 'center', minHeight: 36, paddingHorizontal: space.lg, borderRadius: radius.pill, justifyContent: 'center', marginTop: space.sm },
  todayText: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.semibold },
  rows: { marginTop: space.md },
  bellBtn: { width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center' },
  note: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, lineHeight: 18, marginTop: space.sm },
  methodRow: {
    flexDirection: 'row' as const, alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.card,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 14, elevation: 2,
  },
  methodTitle: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold },
  monthHead: { gap: space.sm, marginBottom: space.sm },
  monthTitle: { fontFamily: fontFamily.system, fontSize: 18, fontWeight: fw.bold },
  monthNav: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between' },
  monthLabel: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold, flexShrink: 1, textAlign: 'center' as const },
  mRow: { flexDirection: 'row' as const, alignItems: 'center', paddingVertical: 9 },
  mHeader: { borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: 2 },
  mHeadText: { fontSize: 12, fontWeight: fw.semibold },
  mDay: { fontFamily: fontFamily.system, flex: 0.7, fontSize: 13, textAlign: 'center' as const },
  mCell: { fontFamily: fontFamily.system, flex: 1, fontSize: 13, textAlign: 'center' as const, fontVariant: ['tabular-nums'] },
});
