import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, BellOff, SlidersHorizontal, CalendarDays, Crown } from 'lucide-react-native';
import { ChevronLeft, ChevronRight } from '@/components/ui/DirectionalIcons';
import { useApp } from '@/providers/AppProvider';
import { formatCityLabel } from '@/utils/location';
import { fontFamily, fontWeight as fw } from '@/constants/typography';
import { radius, screenPadding, space, touch } from '@/constants/layout';
import PrayerHero from '@/components/ui/PrayerHero';
import SectionCard from '@/components/ui/SectionCard';
import PrayerRow from '@/components/ui/PrayerRow';
import { useUpcomingPrayer } from '@/hooks/useUpcomingPrayer';
import { usePrayerTimesFor } from '@/hooks/usePrayerTimesFor';
import Colors from '@/constants/colors';
import { gregorianToHijri, formatHijriDate } from '@/utils/hijri';
import {
  formatTime,
  PRAYER_DISPLAY_NAMES,
  PrayerName,
  CALCULATION_METHODS,
} from '@/utils/prayer-times';

import { t } from '@/i18n';
const PRAYER_LIST: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export default function PrayerScreen() {
  const { theme, settings, updateSettings, prayerTimes, now, city } = useApp();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const upcoming = useUpcomingPrayer();
  const calcFor = usePrayerTimesFor();
  const [dayOffset, setDayOffset] = useState(0);

  // Selected day (today uses the app's own times so the list always matches Home).
  const selectedDate = useMemo(
    () => new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, 12),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dayOffset, now.toDateString()],
  );
  const dayTimes = useMemo(() => (dayOffset === 0 ? prayerTimes : calcFor(selectedDate)), [dayOffset, prayerTimes, calcFor, selectedDate]);
  const dayHijri = useMemo(() => formatHijriDate(gregorianToHijri(selectedDate, settings.hijriAdjustment ?? 0)), [selectedDate, settings.hijriAdjustment]);
  const dayLabel = dayOffset === 0 ? 'Today' : dayOffset === 1 ? 'Tomorrow' : dayOffset === -1 ? 'Yesterday'
    : selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
  const dayDate = selectedDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

  // Alerts: all five prayers are free for everyone (same rule as Settings).
  const enabled: PrayerName[] = settings.enabledNotificationPrayers || [];
  const toggleAlert = (name: PrayerName) => {
    const isOn = enabled.includes(name);
    const updated = isOn ? enabled.filter((p) => p !== name) : [...enabled, name];
    updateSettings({ enabledNotificationPrayers: updated, enabledNotificationPrayer: updated.length > 0 ? updated[0] : null });
  };

  const methodName = CALCULATION_METHODS[settings.calculationMethod]?.name ?? settings.calculationMethod;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.scroll, { paddingTop: insets.top + space.sm }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">{t('prayer.prayerTimes')}</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{formatCityLabel(city)}</Text>
      </View>

      {upcoming && (
        <PrayerHero
          strip
          label={upcoming.isTomorrow ? 'Next Prayer · Tomorrow' : 'Next Prayer'}
          title={PRAYER_DISPLAY_NAMES[upcoming.name]}
          timeLabel={formatTime(upcoming.time, settings.use24hFormat)}
          countdown={upcoming.countdown}
          progress={upcoming.progress}
        />
      )}

      <SectionCard style={styles.dayCard}>
        <View style={styles.dayNav}>
          <TouchableOpacity onPress={() => setDayOffset((d) => d - 1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel={t('prayer.previousDay')}>
            <ChevronLeft size={22} color={theme.accentText} strokeWidth={2} />
          </TouchableOpacity>
          <View style={styles.dayText} accessible accessibilityLabel={`${dayLabel}, ${dayDate}, ${dayHijri}`}>
            <Text style={[styles.dayLabel, { color: theme.text }]}>{dayLabel}</Text>
            <Text style={[styles.daySub, { color: theme.textSecondary }]}>{dayDate}</Text>
            <Text style={[styles.daySub, { color: theme.textSecondary }]}>{dayHijri}</Text>
          </View>
          <TouchableOpacity onPress={() => setDayOffset((d) => d + 1)} style={styles.navBtn} accessibilityRole="button" accessibilityLabel={t('prayer.nextDay')}>
            <ChevronRight size={22} color={theme.accentText} strokeWidth={2} />
          </TouchableOpacity>
        </View>
        {dayOffset !== 0 && (
          <TouchableOpacity onPress={() => setDayOffset(0)} style={[styles.todayBtn, { backgroundColor: theme.active }]} accessibilityRole="button">
            <Text style={[styles.todayText, { color: theme.accentText }]}>{t('prayer.backToToday')}</Text>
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
                      aria-checked={on}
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
          {enabled.length === 0 ? 'Tap a bell for an alert at that time.' : `Alerts: ${enabled.map((p) => PRAYER_DISPLAY_NAMES[p]).join(', ')}.`}
        </Text>
      </SectionCard>

      <View style={[styles.links, { backgroundColor: theme.surface, shadowColor: theme.shadow }]}>
        <TouchableOpacity
          onPress={() => router.push('/prayer/monthly' as any)}
          style={styles.linkRow}
          accessibilityRole="button"
          accessibilityLabel={`Monthly timetable${settings.isPremium ? '' : ', Premium'}`}
          testID="prayer-monthly"
        >
          <CalendarDays size={18} color={theme.accentText} strokeWidth={1.8} />
          <Text style={[styles.methodTitle, styles.flex, { color: theme.text }]}>{t('prayer.monthlyTimetable')}</Text>
          {!settings.isPremium && <Crown size={16} color={Colors.gold} strokeWidth={1.8} />}
          <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.6} />
        </TouchableOpacity>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <TouchableOpacity
          onPress={() => router.push('/more' as any)}
          style={styles.linkRow}
          accessibilityRole="button"
          accessibilityLabel={`Calculation: ${methodName}, ${settings.madhab === 'hanafi' ? 'Hanafi' : "Shafi'i"} Asr. Change in settings`}
        >
          <SlidersHorizontal size={18} color={theme.accentText} strokeWidth={1.8} />
          <View style={styles.flex}>
            <Text style={[styles.methodTitle, { color: theme.text }]}>{methodName}</Text>
            <Text style={[styles.methodSub, { color: theme.textSecondary }]}>
              Asr: {settings.madhab === 'hanafi' ? 'Hanafi' : "Shafi'i"} · Change in Settings
            </Text>
          </View>
          <ChevronRight size={16} color={theme.textTertiary} strokeWidth={1.6} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: screenPadding, paddingBottom: space.lg, gap: space.md },
  flex: { flex: 1 },
  header: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, alignItems: 'baseline', columnGap: space.sm },
  title: { fontFamily: fontFamily.system, fontSize: 24, fontWeight: fw.bold, letterSpacing: -0.4 },
  subtitle: { fontFamily: fontFamily.system, fontSize: 14, fontWeight: fw.regular, flexShrink: 1 },
  dayCard: { paddingVertical: space.sm },
  dayNav: { flexDirection: 'row' as const, alignItems: 'center', justifyContent: 'space-between' },
  navBtn: { width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center' },
  dayText: { flex: 1, alignItems: 'center' },
  dayLabel: { fontFamily: fontFamily.system, fontSize: 17, fontWeight: fw.bold },
  daySub: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, marginTop: 1, textAlign: 'center' as const },
  todayBtn: { alignSelf: 'center', minHeight: 36, paddingHorizontal: space.lg, borderRadius: radius.pill, justifyContent: 'center', marginTop: space.xs },
  todayText: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.semibold },
  rows: { marginTop: space.xs },
  bellBtn: { width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center' },
  note: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, lineHeight: 18, marginTop: space.xs, paddingHorizontal: space.sm },
  links: {
    borderRadius: radius.card, paddingHorizontal: space.lg,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 1, shadowRadius: 14, elevation: 2,
  },
  linkRow: { flexDirection: 'row' as const, alignItems: 'center', gap: space.md, minHeight: 52, paddingVertical: space.sm },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 30 },
  methodTitle: { fontFamily: fontFamily.system, fontSize: 15, fontWeight: fw.semibold },
  methodSub: { fontFamily: fontFamily.system, fontSize: 13, fontWeight: fw.regular, marginTop: 1 },
});
